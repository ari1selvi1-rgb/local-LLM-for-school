# local-LLM-for-school

Import your lessons on your offline local AI model to get a like a teacher at home that can help you with understanding a math problem, explaining something you didn't understand and much more.

> ⚠️⚠️⚠️ **This is my first LLM so do not trust the information given at 100%.** ⚠️⚠️⚠️
> The AI is small and runs on your own computer. It can make mistakes, especially in maths.
> Always check important answers in your lesson or with your teacher. Every answer shows the
> lesson passages it used, so you can check them.

![Screenshot: a maths question answered step by step from an imported lesson](docs/screenshot.png)

<sub>Screenshot taken with the small test model `qwen2.5:1.5b`. More screenshots: [quiz & flashcards](docs/quiz.png), [what you see before the AI is installed](docs/no-ai-yet.png).</sub>

## What it does

- 📥 **Import your lessons**: PDF, Word (`.docx`), text and Markdown files, or paste notes. (Photos of notes work too with the optional OCR add-on.)
- 💬 **Ask questions about them**: the app finds the matching parts of your lessons and the AI answers from them, citing `[1]`, `[2]`… You can open "Lesson passages used" under each answer.
- 🧮 **Maths step by step**, with real formulas (LaTeX, shown with KaTeX).
- 🧒 Modes: *Explain*, *Step by step*, *Explain simply*, *Check my work*.
- 📝 **Quiz and flashcards** made from one lesson.
- 🌍 Answers in the language of your question: English, French, German…
- 🔒 **100% on your computer**: no account, no cloud, no API key, no tracking. Works without internet once installed.

## 📱 iPhone / phone version

There is also a phone version in [`mobile/`](mobile/README.md): a web app you add to your iPhone's home screen from Safari
(no Mac or App Store needed). The AI runs **on the phone itself** (WebGPU, iOS 26+), so after a one-time download
(280 MB or 870 MB, on Wi-Fi) it works offline. Lessons can be PDFs, Word files, text, or photos of your notes.
It is smaller and makes more mistakes than this computer version. Details, install steps and limits: [mobile/README.md](mobile/README.md).

## Install (once)

You need two free things:

1. **Python 3.10 or newer**: <https://www.python.org/downloads/> (on Windows, tick *"Add python.exe to PATH"* during install).
2. **Ollama**, the program that runs the AI on your computer: <https://ollama.com/download>

Then download the AI models. Open a terminal (Mac: *Terminal*, Windows: *PowerShell*) and run:

```bash
ollama pull llama3.2:3b        # the "brain" (about 2 GB)
ollama pull nomic-embed-text   # better search in your lessons (about 270 MB, optional)
```

Which model should I use?

| Model | Size | Good for |
|---|---|---|
| `llama3.2:3b` (default) | ~2 GB | Most laptops (8 GB RAM). Fast. |
| `qwen2.5:3b` | ~2 GB | Same size, often a bit better at maths and French/German. |
| `qwen2.5:7b` | ~4.7 GB | Better answers, needs 16 GB RAM and is slower. |

You can change the model any time in **⚙️ Settings** (first `ollama pull` it).

## Run

Download this project (green **Code** button → *Download ZIP*, then unzip), then:

- **Mac / Linux**: open a terminal in the folder and run `./start.sh`
- **Windows**: double-click `start.bat`

The first start installs what is needed (needs internet once, takes a minute). Then your browser opens
<http://127.0.0.1:8765>. Keep the terminal window open while you use the app; press `Ctrl+C` to stop.

If Ollama is not installed or the model is missing, the app still opens and tells you exactly what to do.
You can already import lessons and search them.

## How to use it

1. **Import lessons**: drop files on *Import lessons* (left). Add a subject if you want.
2. **Ask**: type a question and pick a mode. Tick lessons on the left to ask only about them.
3. **Check**: open *Lesson passages used* under the answer to see where it came from.
4. **Revise**: go to *Quiz & flashcards*, pick a lesson, press *Make a quiz*.

Want to try it first? Import the sample lessons in the [`examples/`](examples) folder (maths in English, biology in French).

Tips: scanned PDFs (only pictures, no text) cannot be read; export them as text or use the OCR add-on.
Big lessons are fine: they are cut into small passages and only the best ones are given to the AI.

### Photos of notes (optional OCR)

1. Install Tesseract: Mac `brew install tesseract`, Linux `sudo apt install tesseract-ocr tesseract-ocr-fra tesseract-ocr-deu`, Windows: <https://github.com/UB-Mannheim/tesseract/wiki>
2. In the project folder: `.venv/bin/pip install -r requirements-ocr.txt` (Windows: `.venv\Scripts\pip install -r requirements-ocr.txt`)
3. Now you can import `.png` / `.jpg` photos. Handwriting recognition is not great; printed text works best.

## Privacy

- Your lessons and the search index are saved only in the `data/` folder of this project. Delete that folder to erase everything.
- The app only listens on `127.0.0.1` (this computer). Other devices and websites cannot reach it.
- The AI runs in Ollama on your computer. Nothing is sent to the internet, there are no accounts and no analytics.
- `data/` is in `.gitignore`, so your lessons are never uploaded to GitHub by mistake.

## How it works (for the curious)

1. **Import** (`schoolllm/importers.py`): files are turned into plain text (page numbers are kept for PDFs).
2. **Chunking** (`schoolllm/chunking.py`): text is cut into overlapping passages of about 1200 characters, remembering the heading.
3. **Search** (`schoolllm/retrieval.py`): BM25 keyword search (works with no AI at all), mixed with
   embeddings from `nomic-embed-text` when available, so questions with different words still match.
4. **Answer** (`schoolllm/prompts.py`, `schoolllm/llm.py`): the best passages are given to the local model with
   instructions to use them, cite them, answer in your language, and say when it is not sure.
   This is called RAG (retrieval-augmented generation).

Settings can also be set with environment variables: `SCHOOL_LLM_CHAT_MODEL`, `SCHOOL_LLM_EMBED_MODEL`,
`OLLAMA_URL`, `SCHOOL_LLM_PORT` (default 8765), `SCHOOL_LLM_DATA` (data folder), `SCHOOL_LLM_NO_BROWSER=1`.

## For developers

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
python -m pytest        # tests run without Ollama
python run.py
```

Project layout: `schoolllm/` (Python backend, FastAPI), `static/` (HTML/CSS/JS frontend, KaTeX bundled in
`static/vendor/katex`, MIT licence), `tests/` (pytest).

## Known limits

- Small local models make mistakes, especially with long calculations. Use *Step by step* and check each step.
- Scanned PDFs need OCR. Handwriting OCR is weak.
- Old Word files (`.doc`), PowerPoint and images inside documents are not read yet.
- Speed depends on your computer: on a laptop without a graphics card an answer can take 10–60 seconds.

## License

MIT, see [LICENSE](LICENSE). KaTeX is © Khan Academy and contributors, MIT licence.
