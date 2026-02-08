# PIC/S GMP Guidance MCP Server

A Model Context Protocol (MCP) server that provides access to PIC/S (Pharmaceutical Inspection Co-operation Scheme) GMP guidance documents and regulatory standards.

## Overview

This MCP server aggregates and serves PIC/S GMP guidance documents, providing comprehensive access to pharmaceutical manufacturing standards and regulatory requirements.

## Features

- **Comprehensive Coverage**: Access to PIC/S GMP guidance documents and annexes
- **Static Database**: Reliable, hardcoded mapping of document codes to PDF URLs and titles
- **PDF Text Extraction**: Full-text content extraction from guidance documents
- **Search Functionality**: Search across document titles and descriptions
- **Error Handling**: Robust fallback mechanisms for reliable operation

## Available Tools

### `list_pics_guidance_documents`
List all available PIC/S GMP guidance documents.

**Parameters:**
- None required

**Example:**
```json
{
  "tool": "list_pics_guidance_documents",
  "arguments": {}
}
```

### `get_pics_guidance_text`
Get full text content from a specific PIC/S guidance document.

**Parameters:**
- `id` (required): Document ID (e.g., "pe-009-1")
- `section` (optional): Specific section number (e.g., "1", "2.1") to extract

**Example:**
```json
{
  "tool": "get_pics_guidance_text",
  "arguments": {
    "id": "pe-009-1",
    "section": "1"
  }
}
```

## Installation

1. Clone or download this MCP server
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the TypeScript code:
   ```bash
   npm run build
   ```

## Configuration

Add this server to your MCP client configuration:

```json
{
  "pics-guidance-mcp": {
    "command": "node",
    "args": ["pics-guidance-mcp/dist/index.js", "--stdio"],
    "cwd": "/path/to/mcp/servers"
  }
}
```

## Usage Examples

### List All PIC/S Guidance Documents
```json
{
  "tool": "list_pics_guidance_documents",
  "arguments": {}
}
```

### Get PIC/S PE 009-1 Document Details
```json
{
  "tool": "get_pics_guidance_text",
  "arguments": {
    "id": "pe-009-1"
  }
}
```

### Extract Specific Section
```json
{
  "tool": "get_pics_guidance_text",
  "arguments": {
    "id": "pe-009-1",
    "section": "2.1"
  }
}
```

## Data Sources

The server uses a comprehensive static database containing:

- **PIC/S GMP Guidance Documents** with direct PDF URLs
- **Official Titles** and descriptions
- **Document Classifications** and categories

This static approach ensures:
- **Reliability**: No dependency on website structure changes
- **Performance**: Fast response times without real-time scraping
- **Consistency**: Stable URLs and metadata

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   MCP Client    │───▶│  PIC/S Guidance │───▶│  Static Database│
│   (Claude, etc) │    │   MCP Server     │    │  (PDF URLs &    │
└─────────────────┘    └──────────────────┘    │   Metadata)     │
                                 │               └─────────────────┘
                                 ▼
                        ┌──────────────────┐
                        │   PDF Extraction │
                        │   (pdf-parse)    │
                        └──────────────────┘
```

## Error Handling

The server includes comprehensive error handling:

- **Invalid Document IDs**: Returns appropriate error messages
- **PDF Access Issues**: Graceful fallback with metadata
- **Network Problems**: Timeout handling and retries
- **Malformed Requests**: Clear validation error messages

## Development

### Building
```bash
npm run build
```

### Testing
```bash
npm test
```

### Development Mode
```bash
npm run dev
```

### Validation
```bash
node validate-server.js
```

## Version History

### v1.0.0 (Current)
- ✅ **Multi-Document Array Method**: Improved handling of multiple PIC/S guidance documents
- ✅ **Static Database Implementation**: Reliable hardcoded mapping of PIC/S documents
- ✅ **PDF Text Extraction**: Full-text extraction with section support
- ✅ **Robust Error Handling**: Comprehensive fallback mechanisms

## Contributing

1. Follow TypeScript best practices
2. Add tests for new functionality
3. Update documentation
4. Ensure error handling for edge cases

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
1. Check the error messages for guidance
2. Validate your document IDs against the static database
3. Ensure proper MCP client configuration
4. Review the server logs for detailed error information

## Related Resources

- [PIC/S Official Website](https://picscheme.org)
- [PIC/S GMP Guidance](https://picscheme.org/en/gmp)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [MCP SDK Documentation](https://github.com/modelcontextprotocol/sdk)