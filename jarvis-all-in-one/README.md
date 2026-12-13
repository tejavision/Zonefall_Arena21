# Jarvis — Captain Edition

Built by me using AI vibe coding.

A dependency-free Python/Tkinter desktop assistant for Windows. Start with
`START-HERE.txt`, then run `install.bat` and `START-JARVIS.bat`.

## Source map

- `jarvis.py`: UI, background API requests, voice review, timer notifications.
- `core.py`: local command routing, bounded arithmetic and atomic JSON storage.
- `providers.py`: Grok Responses, Groq Chat, Gemini GenerateContent and Ollama.
- `windows_voice.py`: Windows System.Speech via fixed PowerShell commands.
- `diagnose.py`: local prerequisite checks, no credential output.
- `tests/test_jarvis.py`: offline unit and HTTP-boundary tests.

Python 3.10+ with Tkinter is required. No external Python dependencies.
Run tests from this folder with `python -m unittest discover -s tests -v`.
Windows launchers contain CRLF line endings and work from paths containing spaces.
Keep a single application instance open; concurrent data writes are not supported.

## API design

Provider endpoints are fixed. Model names are selected from current provider lists
or entered by the user. Secrets are session-only (or read from environment).
The HTTP layer blocks redirects and uses TLS verification for cloud endpoints.
HTTP errors are translated without displaying raw provider bodies or headers.
Local commands do not enter AI conversation history. AI replies cannot call tools.
Successful AI chat context retains at most six pairs and resets when applying settings.
The per-request output cap is not a monetary budget; provider billing still applies.
Grok reasoning items are not retained in subsequent stateless requests; only visible
conversation text is included. AI features here are text-only, with no search tool.

## Primary API references

- https://docs.x.ai/developers/rest-api-reference/inference/responses
- https://console.groq.com/docs/api-reference
- https://ai.google.dev/api/generate-content
- https://ai.google.dev/api/models
- https://docs.ollama.com/api/chat
- https://docs.ollama.com/api/tags
- https://learn.microsoft.com/en-us/dotnet/api/system.speech.recognition.speechrecognitionengine

Refer to START-HERE.txt for privacy, data location, setup and limitations.
