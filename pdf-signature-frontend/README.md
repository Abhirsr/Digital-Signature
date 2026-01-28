# PDF Signature Frontend (Next.js)

Modern Next.js frontend for the PDF Digital Signature service.

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **React Hooks** - State management

## Getting Started

### 1. Install Dependencies

```bash
cd pdf-signature-frontend
npm install
```

### 2. Configure Environment (Optional)

Create `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/pdf
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
pdf-signature-frontend/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles
├── components/
│   └── PdfUploader.tsx     # PDF upload component
├── lib/
│   └── api.ts              # API service layer
└── public/                 # Static assets
```

## Features

- ✨ Drag and drop PDF upload
- 🎨 Beautiful gradient UI with Tailwind CSS
- 📱 Fully responsive design
- ⚡ Real-time file validation
- 🔄 Loading states and error handling
- 📥 Instant download of signed PDFs
- 🎯 TypeScript for type safety

## API Integration

The frontend communicates with the Spring Boot backend:

- **Base URL**: `http://localhost:8080/api/pdf`
- **Endpoints**:
  - `POST /sign` - Sign PDF file
  - `GET /health` - Health check

## Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API base URL (default: http://localhost:8080/api/pdf)

## Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Type checking
npm run lint

# Build for production
npm run build

# Start production server
npm start
```

## Backend Requirements

Make sure the Spring Boot backend is running on port 8080:

```bash
cd ..
java -jar target/pdf-digital-signature-1.0.0.jar
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
