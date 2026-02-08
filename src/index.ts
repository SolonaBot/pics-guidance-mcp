import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import fetch from 'node-fetch';
import * as fs from 'fs';
import * as path from 'path';

interface GuidanceDocument {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
}

class PICSGuidanceServer {
  private server: Server;
  private readonly DOCUMENTS: GuidanceDocument[] = [
    {
      id: 'pe-009-annexes',
      title: 'PIC/S GMP Guide (PE 009-17) Annexes',
      url: 'https://picscheme.org/docview/8881',
      description: 'Provides detailed requirements for the manufacture of sterile medicinal products (Annex 1), including facilities, equipment, personnel, validation, and quality control. Essential for ensuring compliance with GMP standards for sterile products.',
      category: 'GMP Guide'
    },
    {
      id: 'guide-good-practices-healthcare',
      title: 'Guide to Good Practices for the Preparation of Medicinal Products in Healthcare Establishments',
      url: 'https://picscheme.org/docview/3443',
      description: 'Guidance for preparation of medicinal products in healthcare settings, including sterile products, to ensure quality and safety. Helps healthcare facilities meet GMP requirements for compounding and preparation.',
      category: 'Guidance'
    },
    {
      id: 'isolators-aseptic-processing',
      title: 'Isolators Used for Aseptic Processing and Sterility Testing',
      url: 'https://picscheme.org/docview/3441',
      description: 'Recommendations for the use of isolators in aseptic processing and sterility testing to maintain sterility and prevent contamination. Supports validation and operation of isolator systems for sterile manufacturing.',
      category: 'Guidance'
    },
    {
      id: 'recommendation-sterility-testing',
      title: 'Recommendation on Sterility Testing',
      url: 'https://picscheme.org/docview/3442',
      description: 'Guidance on sterility testing methods and requirements for pharmaceutical products. Assists in implementing appropriate sterility testing protocols to verify product safety.',
      category: 'Guidance'
    },
    {
      id: 'validation-aseptic-processes',
      title: 'Validation of Aseptic Processes',
      url: 'https://picscheme.org/docview/3446',
      description: 'Principles and practices for validating aseptic processes to ensure product sterility. Critical for demonstrating process effectiveness and regulatory compliance.',
      category: 'Guidance'
    },
    {
      id: 'validation-master-plan',
      title: 'Validation Master Plan Installation and Operational Qualification Non-Sterile Process Validation Cleaning Validation',
      url: 'https://picscheme.org/docview/3447',
      description: 'Comprehensive guidance on validation activities including qualification, process validation, and cleaning validation. Helps establish robust validation programs for manufacturing facilities.',
      category: 'Guidance'
    },
    {
      id: 'guidance-parametric-release',
      title: 'Guidance on Parametric Release',
      url: 'https://picscheme.org/docview/3448',
      description: 'Guidance on parametric release as an alternative to sterility testing for certain products. Enables more efficient release processes while maintaining quality assurance.',
      category: 'Guidance'
    },
    {
      id: 'joint-pics-ema-concept-paper-annex1',
      title: 'Joint PIC/S-EMA Concept Paper On The Revision Of Annex 1 (Manufacture of Sterile Medicinal Products)',
      url: 'https://picscheme.org/docview/3464',
      description: 'Concept paper outlining proposed revisions to Annex 1 for sterile products manufacturing. Provides insight into upcoming regulatory changes and expectations.',
      category: 'Guidance'
    },
    {
      id: 'good-practices-computerised-systems',
      title: 'Good Practices for Computerised Systems in Regulated GXP Environments',
      url: 'https://picscheme.org/docview/3444',
      description: 'Guidance on computerised systems used in GMP environments. Ensures proper validation and operation of automated systems in sterile manufacturing.',
      category: 'Guidance'
    },
    {
      id: 'guidance-classification-gmp-deficiencies',
      title: 'Guidance on Classification of GMP Deficiencies',
      url: 'https://picscheme.org/docview/2303',
      description: 'Classification system for GMP deficiencies to help assess compliance. Aids in understanding and addressing regulatory findings.',
      category: 'Guidance'
    },
    {
      id: 'guidance-gmp-inspection-reliance',
      title: 'Guidance on GMP Inspection Reliance',
      url: 'https://picscheme.org/docview/2475',
      description: 'Guidance on mutual recognition of GMP inspections between PIC/S participating authorities. Facilitates international regulatory cooperation and reduces inspection burden.',
      category: 'Guidance'
    },
    {
      id: 'good-practices-data-management-integrity',
      title: 'PIC/S Good Practices for Data Management and Integrity in Regulated GMP/GDP Environments',
      url: 'https://picscheme.org/docview/4234',
      description: 'Guidance on data integrity principles and practices in GMP and GDP environments. Essential for maintaining data quality and regulatory compliance.',
      category: 'Guidance'
    },
    {
      id: 'recommendation-quality-system-effectiveness',
      title: 'PIC/S Recommendation How to Evaluate and Demonstrate the Effectiveness of the Pharmaceutical Quality System with regard to Risk-Based Change Management',
      url: 'https://picscheme.org/docview/4294',
      description: 'Guidance on evaluating and demonstrating quality system effectiveness through risk-based change management. Supports continuous improvement and regulatory compliance.',
      category: 'Guidance'
    },
    {
      id: 'recommendation-risk-based-inspection-planning',
      title: 'PIC/S Recommendation on Risk-Based Inspection Planning',
      url: 'https://picscheme.org/docview/3439',
      description: 'Guidance on implementing risk-based approaches to inspection planning. Helps optimize inspection resources and focus on high-risk areas.',
      category: 'Guidance'
    },
    {
      id: 'guidelines-excipient-gmp-risk-assessment',
      title: 'PIC/S Guidelines on Excipient GMP Risk Assessment',
      url: 'https://picscheme.org/docview/2465',
      description: 'Guidance on assessing GMP risks associated with excipients. Assists in ensuring excipient quality in sterile product formulations.',
      category: 'Guidance'
    },
    {
      id: 'guideline-exposure-limits',
      title: 'PIC/S Guideline on Exposure Limits',
      url: 'https://picscheme.org/docview/2467',
      description: 'Guidance on setting health-based exposure limits for pharmaceutical manufacturing. Supports occupational health and safety in sterile manufacturing environments.',
      category: 'Guidance'
    },
    {
      id: 'qa-risk-based-cross-contamination',
      title: 'Questions and Answers (Q&A) on the Implementation of Risk-Based Prevention of Cross-Contamination in Production and \'Guideline on Setting Health-Based Exposure Limits (HBEL) for Use in Risk Identification in the Manufacture of Different Medicinal Products in Shared Facilities\'',
      url: 'https://picscheme.org/docview/1948',
      description: 'Q&A document providing clarification on risk-based approaches to cross-contamination prevention and HBEL setting. Helps implement effective contamination control strategies.',
      category: 'Guidance'
    },
    {
      id: 'aide-memoire-qrm-implementation',
      title: 'Aide Memoire on Assessment of Quality Risk Management (QRM) Implementation',
      url: 'https://picscheme.org/docview/3823',
      description: 'Inspection aide-memoire for assessing quality risk management implementation. Guides inspectors and industry on QRM best practices.',
      category: 'Aide Memoire'
    },
    {
      id: 'aide-memoire-clinical-trial-products',
      title: 'Aide Memoire on GMP Particularities for Clinical Trial Products',
      url: 'https://picscheme.org/docview/3456',
      description: 'Guidance on GMP requirements specific to clinical trial products, including sterile investigational products. Ensures compliance for clinical trial materials.',
      category: 'Aide Memoire'
    },
    {
      id: 'aide-memoire-inspection-biotech',
      title: 'Aide Memoire on Inspection of Biotech',
      url: 'https://picscheme.org/docview/3821',
      description: 'Inspection guidance for biotechnological products, including sterile biologics. Supports inspection of complex sterile manufacturing processes.',
      category: 'Aide Memoire'
    },
    {
      id: 'aide-memoire-inspection-qc-laboratories',
      title: 'Aide Memoire on Inspection of Quality Control Laboratories',
      url: 'https://picscheme.org/docview/3455',
      description: 'Guidance for inspecting quality control laboratories that test sterile products. Ensures reliable testing of sterility and other quality attributes.',
      category: 'Aide Memoire'
    },
    {
      id: 'aide-memoire-inspection-hbel-assessments',
      title: 'Aide Memoire on the Inspection of Health Based Exposure Limit (HBEL) Assessments and Use in Quality Risk Management',
      url: 'https://picscheme.org/docview/1947',
      description: 'Inspection guidance on HBEL assessments in quality risk management. Supports proper implementation of exposure limit programs.',
      category: 'Aide Memoire'
    },
    {
      id: 'aide-memoire-inspection-utilities',
      title: 'Aide-Memoire Inspection of Utilities',
      url: 'https://picscheme.org/docview/3820',
      description: 'Guidance for inspecting utility systems critical for sterile manufacturing (HVAC, water, etc.). Ensures proper design and operation of facility utilities.',
      category: 'Aide Memoire'
    }
  ];
  private readonly CACHE_DIR = path.join(process.cwd(), 'cache');

  constructor() {
    console.error('Initializing PICSGuidanceServer...');
    this.server = new Server(
      {
        name: 'pics-guidance-mcp',
        version: '1.0.0',
      }
    );

    // Ensure cache directory exists
    if (!fs.existsSync(this.CACHE_DIR)) {
      fs.mkdirSync(this.CACHE_DIR, { recursive: true });
    }

    console.error('Setting up tool handlers...');
    this.setupToolHandlers();

    this.server.onerror = (error) => console.error('[MCP Error]', error);
    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
    console.error('PICSGuidanceServer initialized successfully');
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'list_pics_guidance_documents',
          description: 'List all available PIC/S GMP guidance documents',
          inputSchema: {
            type: 'object',
            properties: {}
          }
        },
        {
          name: 'get_pics_guidance_text',
          description: 'Get full text content from a specific PIC/S guidance document',
          inputSchema: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'Document ID (e.g., "pe-009-1")'
              },
              section: {
                type: 'string',
                description: 'Optional: specific section number (e.g., "1", "2.1") to extract'
              }
            },
            required: ['id']
          }
        }
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'list_pics_guidance_documents':
            return this.listGuidanceDocuments();
          case 'get_pics_guidance_text':
            return await this.getGuidanceText(args?.id as string, args?.section as string);
          default:
            throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
      } catch (error) {
        if (error instanceof McpError) throw error;
        throw new McpError(ErrorCode.InternalError, `Tool error: ${error}`);
      }
    });
  }

  private listGuidanceDocuments() {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          documents: this.DOCUMENTS.map(doc => ({
            id: doc.id,
            title: doc.title,
            url: doc.url,
            description: doc.description,
            category: doc.category
          })),
          count: this.DOCUMENTS.length,
          source: 'PIC/S GMP Guidance Documents'
        }, null, 2)
      }]
    };
  }

  private async getGuidanceText(id: string, section?: string) {
    console.error(`[DEBUG] getGuidanceText called with id: "${id}", section: "${section || 'none'}"`);
    const doc = this.DOCUMENTS.find(d => d.id === id);
    if (!doc) {
      console.error(`[DEBUG] Document with id "${id}" not found in DOCUMENTS array`);
      throw new McpError(ErrorCode.InvalidParams, `Document with id "${id}" not found`);
    }
    console.error(`[DEBUG] Found document: ${doc.title}`);

    const cachePath = path.join(this.CACHE_DIR, `${id}.pdf`);

    let buffer: Buffer;

    if (fs.existsSync(cachePath)) {
      console.error(`Loading cached PDF for ${id}`);
      buffer = fs.readFileSync(cachePath);
    } else {
      console.error(`Fetching PDF for ${id} from ${doc.url}`);
      const response = await fetch(doc.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        }
      });

      if (!response.ok) {
        throw new McpError(ErrorCode.InternalError, `Failed to fetch PDF: HTTP ${response.status}`);
      }

      buffer = Buffer.from(await response.arrayBuffer());
      fs.writeFileSync(cachePath, buffer);
      console.error(`Cached PDF for ${id}`);
    }

    console.error(`Parsing PDF for ${id}`);
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
    const pdf = await loadingTask.promise;
    let rawText = '';
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      try {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => {
            const str = typeof item.str === 'string' ? item.str : '';
            if (!str) {
              return '';
            }
            return item.hasEOL ? `${str}\n` : `${str} `;
          })
          .join('');
        rawText += `${pageText}\n`;
      } catch (pageError) {
        console.error(`Error extracting page ${pageNum}:`, pageError);
        // Continue with next page
      }
    }

    const normalizedText = this.normalizeText(rawText);

    // If specific section requested, try to extract it
    const sectionText = section
      ? this.extractSection(normalizedText, section)
      : normalizedText;

    // Clean the text
    const extractedText = this.cleanText(sectionText);

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          id: doc.id,
          title: doc.title,
          url: doc.url,
          description: doc.description,
          category: doc.category,
          section: section || 'Full document',
          text: extractedText,
          pages: pdf.numPages,
          textLength: extractedText.length,
          extractedAt: new Date().toISOString(),
          source: 'PIC/S GMP Guidance Documents'
        }, null, 2)
      }]
    };
  }

  private normalizeText(text: string): string {
    const withoutDocMap = this.stripDocumentMap(text);

    const cleaned = withoutDocMap
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    const lines = cleaned
      .split('\n')
      .map(line => line.trim())
      .map(line => line.replace(/^(\d+)\s+(?=\d+\b)/, '').trim())
      .filter(line => line);

    return lines.join('\n');
  }

  private stripDocumentMap(text: string): string {
    // For PIC/S documents, no specific document map to strip
    return text;
  }

  private extractSection(text: string, section: string): string {
    const sectionName = section;
    const sectionNameLower = sectionName.toLowerCase();
    let sectionNumber = section;

    // Use Arabic numerals for PIC/S guidance sections
    sectionNumber = section;

    const lines = text.split('\n').map(line => line.trim()).filter(line => line);

    // Skip table of contents - find where actual content starts
    let contentStartIndex = 0;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes('introduction') ||
          lines[i].toLowerCase().includes('scope') ||
          (lines[i].match(/^\d+\s+/))) {
        contentStartIndex = i;
        break;
      }
    }

    const headingRegex = /(\d+(?:\.\d+)*)\.\s+(.*)$/;
    let startIndex = -1;

    // Search from content start to avoid TOC matches
    for (let i = contentStartIndex; i < lines.length; i++) {
      const line = lines[i];
      const headingMatch = line.match(headingRegex);
      if (!headingMatch) {
        continue;
      }

      const [, headingNumber, headingTitle] = headingMatch;
      const headingTitleTrimmed = headingTitle.trim();

      // Skip TOC entries that end with page numbers
      if (/\d+$/.test(headingTitleTrimmed)) {
        continue;
      }

      if (!/^[A-Z]/.test(headingTitleTrimmed)) {
        continue;
      }
      const headingTitleLower = headingTitleTrimmed.toLowerCase();

      if (headingNumber === sectionNumber || headingNumber === section) {
        startIndex = i;
        break;
      }

      if (headingTitleLower.startsWith(sectionNameLower)) {
        startIndex = i;
        break;
      }
    }

    if (startIndex === -1) {
      for (let i = contentStartIndex; i < lines.length; i++) {
        const line = lines[i];
        if (/^[IVXLCDM\d]/.test(line) && (line.toLowerCase().startsWith(sectionNameLower + '.') || line.toLowerCase().startsWith(sectionNameLower + ' '))) {
          startIndex = i;
          break;
        }
      }
    }

    if (startIndex === -1) {
      return `Section ${section} not found in the document.`;
    }

    let endIndex = lines.length;
    const normalizedSection = sectionNumber || section;

    for (let i = startIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      const headingMatch = line.match(headingRegex);
      if (!headingMatch) {
        continue;
      }

      const [, headingNumber, headingTitle] = headingMatch;
      if (!/^[A-Z]/.test(headingTitle.trim())) {
        continue;
      }

      const isSameOrChildSection =
        headingNumber === normalizedSection ||
        headingNumber.startsWith(`${normalizedSection}.`);
      if (!isSameOrChildSection) {
        endIndex = i;
        break;
      }
    }

    const sectionLines = lines.slice(startIndex, endIndex);
    const extractedText = sectionLines.join('\n');

    if (extractedText.trim().length < 200) {
      return `Section ${section} content appears incomplete. Extracted (${extractedText.length} chars): ${extractedText.substring(0, 500)}...`;
    }

    return extractedText;
  }

  private cleanText(text: string): string {
    return text
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  async run() {
    console.error('PIC/S Guidance MCP server starting...');
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('PIC/S Guidance MCP server connected and ready');
  }
}

// Start the MCP server
const server = new PICSGuidanceServer();
server.run().catch(console.error);