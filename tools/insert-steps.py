"""Writes solution steps into the «## Pauta» of an exam markdown file.

Usage:  python tools/insert-steps.py <exam.md> <steps.txt>
steps.txt holds blocks: a line with the question number, then its steps as "- Label: text" lines.
Steps already under that answer are replaced, so running it again is safe.
"""
import re
import sys
from pathlib import Path

QUESTION = re.compile(r'^(\d+)\.\s')
STEP = re.compile(r'^\s+-\s+[^:]{1,40}:\s')


def read_steps(text: str) -> dict[int, list[str]]:
    steps: dict[int, list[str]] = {}
    current = None
    for line in text.splitlines():
        if re.fullmatch(r'\d+', line.strip()):
            current = int(line.strip())
            steps[current] = []
        elif current is not None and line.strip().startswith('- '):
            steps[current].append('   ' + line.strip())
    return steps


def insert(markdown: str, steps: dict[int, list[str]]) -> str:
    lines = markdown.replace('\r', '').split('\n')
    start = next((i for i, l in enumerate(lines) if re.match(r'^##\s+Pauta', l, re.I)), None)
    if start is None:
        raise SystemExit('El archivo no tiene «## Pauta».')
    out = lines[:start + 1]
    current = None
    for line in lines[start + 1:]:
        if STEP.match(line):
            continue  # old steps are replaced by the new ones
        m = QUESTION.match(line)
        if m:
            if current is not None:
                out.extend(steps.get(current, []))
            current = int(m.group(1))
        elif current is not None and not line.strip():
            out.extend(steps.get(current, []))
            current = None
        out.append(line)
    if current is not None:
        out.extend(steps.get(current, []))
    return '\n'.join(out)


if __name__ == '__main__':
    exam, source = Path(sys.argv[1]), Path(sys.argv[2])
    steps = read_steps(source.read_text(encoding='utf-8'))
    exam.write_text(insert(exam.read_text(encoding='utf-8'), steps), encoding='utf-8')
    print(f'{exam.name}: pasos en {len(steps)} preguntas')
