# MyChat RAG

A conversational AI application that enables chatting with documents using Retrieval-Augmented Generation (RAG). Upload your documents, and the AI will answer questions based on their content.

## Features

- **RAG Chat**: Chat with your documents using context-aware AI responses
- **Document Upload**: Drag & drop support for `.txt`, `.md`, and `.docx` files
- **Multiple Conversations**: Create and manage separate chat sessions
- **Search**: Find conversations by title or message content
- **Export**: Download conversations as JSON, Markdown, or plain text
- **Dark Mode**: Catppuccin color palette (Latte/Mocha themes)
- **Internationalization**: Full ES/EN language support
- **Accessibility**: ARIA labels, keyboard navigation, focus management
- **Performance**: Virtualized message list for large conversations
- **Local Storage**: SQLite database for chat history and vector store

## Tech Stack

- **Framework**: Next.js 16 (App Router) + TypeScript
- **LLM**: MiniMax-M2.7 (OpenAI-compatible API)
- **Embeddings**: OpenAI text-embedding-3-small
- **Database**: SQLite (better-sqlite3)
- **Styling**: Tailwind CSS 4
- **UI Components**: React Dropzone, React Window, Lucide React
- **i18n**: next-intl
- **Package Manager**: pnpm

## Architecture

### RAG Pipeline

1. **Document Ingestion**
   - User uploads documents via drag & drop
   - Server parses files (txt/md/docx) and extracts text
   - Text is chunked into ~500 token segments with 50 token overlap
   - Each chunk is embedded using OpenAI's text-embedding-3-small
   - Embeddings stored as BLOBs in SQLite `chunks` table

2. **Chat Query**
   - User sends a message
   - Query is embedded using the same model
   - Cosine similarity search retrieves top-5 most relevant chunks
   - Context is injected into the prompt with retrieved chunks
   - MiniMax-M2.7 generates a response with streaming (SSE)
   - Response is saved to SQLite and displayed token-by-token

### Database Schema

```sql
-- Documents uploaded by user
documents (id, name, size, chunks_count, created_at)

-- Text chunks with embeddings
chunks (id, document_id, text, embedding BLOB, metadata)

-- Chat conversations
conversations (id, title, created_at, updated_at)

-- Chat messages
messages (id, conversation_id, role, content, created_at)
```

## Prerequisites

- Node.js 20+ and pnpm 11+
- MiniMax API key (for chat completions)
- OpenAI API key (for embeddings)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mychat-rag
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and add your API keys:
   ```bash
   MINIMAX_API_KEY=your_minimax_api_key
   MINIMAX_BASE_URL=https://api.minimax.io/v1
   MINIMAX_MODEL=MiniMax-M2.7
   OPENAI_API_KEY=your_openai_api_key
   DATA_DIR=./data
   ```

4. **Run the development server**
   ```bash
   pnpm dev
   ```

5. **Open the app**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MINIMAX_API_KEY` | Your MiniMax API key | Required |
| `MINIMAX_BASE_URL` | MiniMax API endpoint | `https://api.minimax.io/v1` |
| `MINIMAX_MODEL` | Model to use for chat | `MiniMax-M2.7` |
| `OPENAI_API_KEY` | OpenAI API key for embeddings | Required |
| `DATA_DIR` | Directory for SQLite database | `./data` |

### Data Storage

All data is stored locally in the `data/` directory:
- `chat.db` - SQLite database with documents, chunks, conversations, and messages

## Usage

### Upload Documents

1. Drag and drop files into the sidebar dropzone, or click to select
2. Supported formats: `.txt`, `.md`, `.docx`
3. Documents are automatically processed and indexed
4. View uploaded documents in the document list

### Chat with Documents

1. Create a new conversation or select an existing one
2. Type your question in the chat input
3. The AI will search for relevant context in your documents
4. Responses stream in real-time with token-by-token display
5. Full conversation history is preserved

### Search Conversations

- Use the search input in the sidebar
- Searches both conversation titles and message content
- Results show preview snippets of matching text

### Export Conversations

1. Click the export button in the chat header
2. Choose format: JSON, Markdown, or Plain Text
3. File downloads automatically

### Theme Toggle

- Click the sun/moon icon in the header
- Theme preference is saved in localStorage

## Project Structure

```
mychat-rag/
├── app/
│   ├── [locale]/              # i18n routes (es, en)
│   │   ├── layout.tsx         # Root layout with providers
│   │   └── page.tsx           # Main chat page
│   ├── api/
│   │   ├── chat/              # Chat completion with RAG
│   │   ├── conversations/     # CRUD + search + export
│   │   └── documents/         # Upload and manage docs
│   └── globals.css            # Catppuccin theme variables
├── components/
│   ├── ChatPanel.tsx          # Chat interface with streaming
│   ├── ConversationList.tsx   # Sidebar conversation list
│   ├── DocumentUploader.tsx   # Drag & drop upload
│   ├── DocumentList.tsx       # Uploaded documents list
│   ├── Sidebar.tsx            # Main sidebar container
│   ├── ThemeProvider.tsx      # Dark mode context
│   ├── ThemeToggle.tsx        # Theme switcher button
│   ├── ToastProvider.tsx      # Toast notifications
│   └── ConfirmDialog.tsx      # Confirmation modals
├── lib/
│   ├── db.ts                  # SQLite setup and queries
│   ├── minimax.ts             # MiniMax API client
│   ├── openai.ts              # OpenAI client for embeddings
│   ├── rag/
│   │   ├── chunker.ts         # Text chunking logic
│   │   ├── embedder.ts        # Embedding generation
│   │   ├── vectorStore.ts     # SQLite vector storage
│   │   └── retriever.ts       # Cosine similarity search
│   └── parsers/               # Document parsers (txt, md, docx)
├── i18n/                      # next-intl configuration
├── messages/                  # Translation files (es.json, en.json)
└── data/                      # SQLite database (gitignored)
```

## API Endpoints

### Chat
- `POST /api/chat` - Send message and get streaming RAG response

### Conversations
- `GET /api/conversations` - List all conversations
- `POST /api/conversations` - Create new conversation
- `DELETE /api/conversations/[id]` - Delete conversation
- `GET /api/conversations/[id]` - Get conversation messages
- `GET /api/conversations/search?q=query` - Search conversations
- `GET /api/conversations/[id]/export?format=json|markdown|txt` - Export conversation

### Documents
- `GET /api/documents` - List all documents
- `POST /api/documents` - Upload documents (multipart/form-data)
- `DELETE /api/documents/[id]` - Delete document and its chunks

## Development

### Available Scripts

```bash
# Development
pnpm dev          # Start dev server with Turbopack

# Production
pnpm build        # Build for production
pnpm start        # Start production server

# Code Quality
pnpm lint         # Run ESLint
```

### Adding New Features

1. **New document type**: Add parser in `lib/parsers/`
2. **New UI component**: Create in `components/` with Catppuccin classes
3. **New API route**: Add in `app/api/` following existing patterns
4. **New translations**: Update `messages/es.json` and `messages/en.json`

## Performance Considerations

- **Vector Search**: Cosine similarity computed in JavaScript. Suitable for <100k chunks. For larger datasets, consider migrating to a dedicated vector database.
- **Message Virtualization**: Conversations with 50+ messages use react-window for efficient rendering.
- **Database**: SQLite with WAL mode for concurrent reads. Foreign keys and indexes optimized for common queries.

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires ES2020+ support

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Acknowledgments

- **MiniMax** for the M2.7 language model
- **OpenAI** for the embedding model
- **Catppuccin** for the color palette
- **shadcn/ui** for design inspiration
