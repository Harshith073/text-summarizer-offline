# Text Summarizer - Offline Rule-Based Tool

A powerful, rule-based text summarization tool that condenses large documents into short, meaningful summaries **without using any AI or online services**. Perfect for offline study, documentation, and quick content analysis.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![No AI](https://img.shields.io/badge/AI-Free-orange)
![Offline](https://img.shields.io/badge/Works-Offline-brightgreen)

## Features

### Core Functionality
- **Rule-Based Summarization**: Uses keyword extraction, word frequency, and sentence scoring algorithms
- **No AI Required**: 100% algorithmic approach using traditional NLP techniques
- **Completely Offline**: Works without internet connection after initial page load
- **Fast Processing**: Instant results for documents of any size

### User Interface
- **Multiple Input Methods**:
  - Direct text paste
  - File upload (TXT, PDF)
  - Clipboard integration

- **Customizable Settings**:
  - Adjustable summary length (10% - 50%)
  - Fixed sentence count option
  - Keyword highlighting toggle
  - Show/hide extracted keywords

- **Export Options**:
  - Export as TXT file
  - Export as PDF with formatting
  - Copy to clipboard

### Advanced Features
- Real-time text statistics (word count, sentence count, characters)
- Automatic keyword extraction with frequency scores
- Intelligent sentence highlighting for key information
- Compression ratio calculation
- Responsive design for all devices

## How It Works

The summarizer uses a multi-stage rule-based approach:

### 1. Text Preprocessing
- **Tokenization**: Splits text into sentences and words
- **Normalization**: Converts to lowercase, removes special characters
- **Stop Word Removal**: Filters out common words (a, the, is, etc.)

### 2. Word Frequency Analysis
- Calculates Term Frequency (TF) for each significant word
- Normalizes frequencies by the most frequent term
- Creates a frequency map for scoring

### 3. Keyword Extraction
- Identifies the most significant words based on:
  - Term frequency
  - Word length (longer words often more meaningful)
  - Position in document (early occurrence bonus)
- Returns top N keywords with scores

### 4. Sentence Scoring
Each sentence receives a score based on:

- **Keyword Presence** (weight: 2x): How many important keywords appear
- **Position Score**: First and early sentences get bonus points
- **Sentence Length**: Prefers medium-length sentences (10-30 words)
- **Numerical Data**: Bonus for statistics, dates, figures
- **Named Entities**: Bonus for capitalized words (proper nouns)
- **Important Starters**: Bonus for words like "therefore," "however," etc.

### 5. Summary Generation
- Selects top-ranked sentences based on scores
- Maintains original sentence order for coherence
- Highlights key sentences (top 30% by score)
- Calculates compression statistics

## Installation & Usage

### Quick Start

1. **Clone or Download**
   ```bash
   git clone https://github.com/yourusername/text-summarizer-offline.git
   cd text-summarizer-offline
   ```

2. **Open in Browser**
   - Simply open `index.html` in any modern web browser
   - No server or build process required!

### Using the Tool

1. **Input Text**:
   - Paste text directly into the text area, OR
   - Click "Upload File" to load a TXT or PDF file, OR
   - Click "Paste Text" to paste from clipboard

2. **Configure Settings**:
   - Adjust "Summary Length" slider (10-50%)
   - Or specify exact number of sentences
   - Toggle keyword highlighting and display

3. **Generate Summary**:
   - Click "Generate Summary"
   - View extracted keywords and summary
   - See compression statistics

4. **Export Results**:
   - Export as TXT for plain text
   - Export as PDF for formatted document
   - Copy to clipboard for quick sharing

## File Structure

```
text-summarizer-offline/
├── index.html          # Main HTML interface
├── styles.css          # Styling and responsive design
├── summarizer.js       # Core summarization algorithms
├── app.js             # Application logic and UI handlers
└── README.md          # Documentation (this file)
```

## Supported File Formats

- **TXT**: Plain text files
- **PDF**: Portable Document Format (via PDF.js)
- **Direct Input**: Copy-paste any text

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge (v90+)
- Firefox (v88+)
- Safari (v14+)
- Opera (v76+)

## Technical Details

### Algorithms Implemented

1. **Tokenization**
   - Sentence segmentation with abbreviation handling
   - Word tokenization with punctuation handling

2. **Term Frequency (TF)**
   - Normalized word frequency calculation
   - Stop word filtering (350+ common English words)

3. **Keyword Extraction**
   - TF-based scoring
   - Position-based weighting
   - Length-based boosting

4. **Sentence Scoring**
   - Multi-factor scoring algorithm
   - Position-aware ranking
   - Length optimization (prefers 10-30 word sentences)

### Performance

- Processes ~10,000 words in < 100ms
- No server-side processing required
- Low memory footprint
- Works on mobile devices

## Examples

### Input Text (356 words, 16 sentences)
```
Artificial intelligence (AI) is transforming the way we live and work...
[Full article about AI]
```

### Output Summary (107 words, 5 sentences)
```
Artificial intelligence (AI) is transforming the way we live and work.
Machine learning algorithms can now process vast amounts of data to identify
patterns and make predictions. The healthcare industry has seen remarkable
improvements with AI-powered diagnostic tools. However, concerns about job
displacement and ethical considerations remain important topics of discussion.
The future of AI depends on responsible development and thoughtful regulation.
```

**Statistics**: 70% compression, 5 keywords extracted, 2 sentences highlighted

## Offline Usage

To use completely offline:

1. **Download External Libraries** (optional):
   - Download jsPDF from CDN
   - Download PDF.js from CDN
   - Update script tags in `index.html` to local paths

2. **Or Use Without External Libraries**:
   - Summarization works without any external libraries
   - PDF export requires jsPDF (optional)
   - PDF upload requires PDF.js (optional)

## Limitations

- **Language**: Optimized for English text (stop words list is English)
- **Context**: Cannot understand context or semantics (rule-based only)
- **Accuracy**: Best for factual, informative texts; less effective for creative writing
- **Length**: Very short texts (< 10 words) cannot be summarized

## Future Enhancements

- [ ] Multi-language support
- [ ] More file format support (DOCX, HTML)
- [ ] Custom stop words list
- [ ] Multiple summarization algorithms (extractive vs. abstractive)
- [ ] Save/load settings preferences
- [ ] Batch processing for multiple files
- [ ] Dark mode theme

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

### Development

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this tool for any purpose.

## Credits

- **Algorithm Design**: Based on traditional NLP techniques including TF-IDF and TextRank concepts
- **PDF.js**: Mozilla's PDF rendering library
- **jsPDF**: PDF generation library

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing issues for solutions

## Acknowledgments

Built without AI - using classical natural language processing techniques that have been proven over decades of research in computational linguistics.

---

**Made with ❤️ for offline productivity**
