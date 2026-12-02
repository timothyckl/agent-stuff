# PDF

Set `source` to the PDF’s local path or URL, then run:

```sh
skill="$HOME/.pi/agent/skills/parse"
"$skill/.venv/bin/python" "$skill/scripts/parse_pdf.py" "$source"
```

The script prints Markdown to stdout. Docling may download model files on the
first run.

If the virtual environment is missing, create it with Python 3.12 and install
its dependencies. On macOS, `brew install python@3.12` provides the interpreter
if `python3.12` is unavailable.

```sh
skill="$HOME/.pi/agent/skills/parse"
python3.12 -m venv "$skill/.venv"
"$skill/.venv/bin/python" -m pip install -r "$skill/requirements.txt"
```

Read stdout directly for short PDFs. For long PDFs or requests for a specific
section, redirect stdout to a temporary file and read only the relevant parts.
Keep a permanent copy only if the user asks for one.
