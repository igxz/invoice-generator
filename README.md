# Invoice Generator

Automated PDF tax invoice generator built with TypeScript and Puppeteer. Designed for freelancers and contractors who need to produce professional invoices quickly.

## Features

- Professional A4 PDF output with clean, modern layout
- Auto-incrementing invoice numbers (SZC-XXXXX format)
- Configurable client, sender info, GST rate, and due date offset
- Multi-line item descriptions rendered as bullet points
- Subtotal / GST / Total breakdown
- Claude Code `/invoice` command with interactive wizard

## Prerequisites

- Node.js >= 18
- pnpm

## Setup

```bash
# Install dependencies
pnpm install

# Copy and configure your settings
cp invoice-config.example.json invoice-config.json
# Edit invoice-config.json with your details

# Build
pnpm build
```

## Configuration

Edit `invoice-config.json`:

| Field | Description |
|---|---|
| `lastInvoiceNumber` | Auto-incremented on each generation |
| `defaultClient` | Default client name |
| `sender.name` | Your name |
| `sender.irdNumber` | Your IRD number |
| `sender.phone` | Your phone number |
| `sender.bankAccount` | Your bank account number |
| `dueDateDays` | Days after invoice date for due date |
| `gstRate` | GST rate (0 = no GST, 0.15 = 15%) |
| `defaultFirstItem` | Default name and description for the first invoice item |

## Usage

### CLI

```bash
# Basic usage
node dist/index.js --item "NAS|System update\nUser management|2|120"

# Full options
node dist/index.js \
  --date "2026-03-30" \
  --period "March 2026" \
  --client "Client Name" \
  --item "NAS|System update\nUser management|2|120" \
  --item "Others|PDF troubleshooting|1|120" \
  --output "./custom-path.pdf"
```

### Item format

```
--item "ItemName|Description|Hours|HourlyRate"
```

- Use `\n` in the description to create multiple bullet points
- Rate is per hour

### Claude Code Command

If you use [Claude Code](https://claude.ai/claude-code), copy the command file to your Claude commands directory:

```bash
mkdir -p ~/.claude/commands
cp .claude/commands/invoice.md ~/.claude/commands/invoice.md
```

Then use `/invoice` in Claude Code to launch an interactive wizard that walks you through:

1. Service period (month/year)
2. Item details (name, description, hours, rate)
3. Confirmation summary
4. PDF generation

## Output

Generated invoices are saved to `./invoices/` with filenames matching the invoice number (e.g. `SZC-00107.pdf`).

## Testing

```bash
pnpm test
```

## Project Structure

```
src/
├── types.ts          # TypeScript interfaces
├── config.ts         # Config load/save, invoice number management
├── template.ts       # HTML template generation
├── generator.ts      # PDF rendering with Puppeteer
├── index.ts          # CLI entry point
└── __tests__/        # Unit tests
    ├── config.test.ts
    ├── generator.test.ts
    └── template.test.ts
```
