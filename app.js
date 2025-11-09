/**
 * Text Summarizer - Application Logic
 * Handles UI interactions, file processing, and exports
 */

// Initialize summarizer
const summarizer = new TextSummarizer();
let currentSummaryResult = null;

// DOM Elements
const inputText = document.getElementById('inputText');
const fileInput = document.getElementById('fileInput');
const pasteBtn = document.getElementById('pasteBtn');
const clearBtn = document.getElementById('clearBtn');
const summarizeBtn = document.getElementById('summarizeBtn');
const summaryLengthSlider = document.getElementById('summaryLength');
const summaryLengthValue = document.getElementById('summaryLengthValue');
const sentenceCountInput = document.getElementById('sentenceCount');
const highlightKeyCheckbox = document.getElementById('highlightKey');
const showKeywordsCheckbox = document.getElementById('showKeywords');
const resultsSection = document.getElementById('resultsSection');
const keywordsContainer = document.getElementById('keywordsContainer');
const keywordsList = document.getElementById('keywordsList');
const summaryOutput = document.getElementById('summaryOutput');
const exportTxtBtn = document.getElementById('exportTxt');
const exportPdfBtn = document.getElementById('exportPdf');
const copySummaryBtn = document.getElementById('copySummary');

// Stats elements
const wordCount = document.getElementById('wordCount');
const sentenceCount = document.getElementById('sentenceCount');
const charCount = document.getElementById('charCount');
const summaryWordCount = document.getElementById('summaryWordCount');
const summarySentenceCount = document.getElementById('summarySentenceCount');
const compressionRatio = document.getElementById('compressionRatio');

/**
 * Update text statistics
 */
function updateTextStats() {
    const text = inputText.value;
    const stats = summarizer.analyzeText(text);

    wordCount.textContent = `Words: ${stats.words}`;
    sentenceCount.textContent = `Sentences: ${stats.sentences}`;
    charCount.textContent = `Characters: ${stats.characters}`;
}

/**
 * Update summary length display
 */
summaryLengthSlider.addEventListener('input', (e) => {
    summaryLengthValue.textContent = `${e.target.value}%`;
});

/**
 * Handle text input changes
 */
inputText.addEventListener('input', updateTextStats);

/**
 * Paste from clipboard
 */
pasteBtn.addEventListener('click', async () => {
    try {
        const text = await navigator.clipboard.readText();
        inputText.value = text;
        updateTextStats();
        showNotification('Text pasted successfully!', 'success');
    } catch (err) {
        showNotification('Failed to paste from clipboard. Please paste manually.', 'error');
    }
});

/**
 * Clear input text
 */
clearBtn.addEventListener('click', () => {
    inputText.value = '';
    updateTextStats();
    resultsSection.style.display = 'none';
    currentSummaryResult = null;
});

/**
 * Handle file upload
 */
fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
        const text = await readFile(file);
        inputText.value = text;
        updateTextStats();
        showNotification(`File "${file.name}" loaded successfully!`, 'success');
    } catch (err) {
        showNotification(`Error reading file: ${err.message}`, 'error');
    }

    // Reset file input
    fileInput.value = '';
});

/**
 * Read file content based on type
 */
async function readFile(file) {
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.txt')) {
        return await readTextFile(file);
    } else if (fileName.endsWith('.pdf')) {
        return await readPDFFile(file);
    } else {
        throw new Error('Unsupported file type. Please upload TXT or PDF files.');
    }
}

/**
 * Read text file
 */
function readTextFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(new Error('Failed to read file'));
        reader.readAsText(file);
    });
}

/**
 * Read PDF file using PDF.js
 */
async function readPDFFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = async (e) => {
            try {
                const typedArray = new Uint8Array(e.target.result);

                // Load PDF using PDF.js
                if (typeof pdfjsLib === 'undefined') {
                    reject(new Error('PDF.js library not loaded'));
                    return;
                }

                const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
                let fullText = '';

                // Extract text from each page
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map(item => item.str).join(' ');
                    fullText += pageText + '\n';
                }

                resolve(fullText);
            } catch (err) {
                reject(new Error('Failed to parse PDF file'));
            }
        };

        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsArrayBuffer(file);
    });
}

/**
 * Generate summary
 */
summarizeBtn.addEventListener('click', () => {
    const text = inputText.value.trim();

    if (!text) {
        showNotification('Please enter or upload some text first!', 'error');
        return;
    }

    if (text.split(/\s+/).length < 10) {
        showNotification('Text is too short to summarize. Please provide at least 10 words.', 'error');
        return;
    }

    try {
        // Get settings
        const summaryLength = parseInt(summaryLengthSlider.value);
        const maxSentences = sentenceCountInput.value ?
            parseInt(sentenceCountInput.value) : null;
        const highlightKey = highlightKeyCheckbox.checked;
        const showKeywords = showKeywordsCheckbox.checked;

        // Generate summary
        currentSummaryResult = summarizer.summarize(text, {
            summaryLength,
            maxSentences,
            highlightKey
        });

        // Display results
        displayResults(currentSummaryResult, showKeywords, highlightKey);
        resultsSection.style.display = 'block';

        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

        showNotification('Summary generated successfully!', 'success');
    } catch (err) {
        showNotification(`Error: ${err.message}`, 'error');
    }
});

/**
 * Display summary results
 */
function displayResults(result, showKeywords, highlightKey) {
    // Display keywords
    if (showKeywords) {
        keywordsContainer.style.display = 'block';
        keywordsList.innerHTML = '';

        result.keywords.forEach(keyword => {
            const tag = document.createElement('div');
            tag.className = 'keyword-tag';
            tag.innerHTML = `
                <span>${keyword.word}</span>
                <span class="keyword-weight">${keyword.frequency}</span>
            `;
            keywordsList.appendChild(tag);
        });
    } else {
        keywordsContainer.style.display = 'none';
    }

    // Display summary with highlighting
    summaryOutput.innerHTML = '';

    result.sentences.forEach((sentence, index) => {
        const span = document.createElement('span');
        span.className = 'summary-sentence';

        if (highlightKey && sentence.isKey) {
            span.classList.add('highlighted');
        }

        span.textContent = sentence.text + ' ';
        summaryOutput.appendChild(span);
    });

    // Update stats
    summaryWordCount.textContent = `Words: ${result.stats.summaryWords}`;
    summarySentenceCount.textContent = `Sentences: ${result.stats.summarySentences}`;
    compressionRatio.textContent = `Compression: ${result.stats.compressionRatio}%`;
}

/**
 * Export summary as TXT
 */
exportTxtBtn.addEventListener('click', () => {
    if (!currentSummaryResult) {
        showNotification('Generate a summary first!', 'error');
        return;
    }

    const content = generateExportContent(currentSummaryResult);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summary_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    showNotification('Summary exported as TXT!', 'success');
});

/**
 * Export summary as PDF
 */
exportPdfBtn.addEventListener('click', () => {
    if (!currentSummaryResult) {
        showNotification('Generate a summary first!', 'error');
        return;
    }

    try {
        // Check if jsPDF is loaded
        if (typeof jspdf === 'undefined') {
            showNotification('PDF library not loaded. Please refresh the page.', 'error');
            return;
        }

        const { jsPDF } = jspdf;
        const doc = new jsPDF();

        // Add title
        doc.setFontSize(18);
        doc.setFont(undefined, 'bold');
        doc.text('Text Summary', 20, 20);

        // Add generation date
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 30);

        // Add statistics
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Statistics:', 20, 45);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);

        const stats = currentSummaryResult.stats;
        doc.text(`Original: ${stats.originalSentences} sentences, ${stats.originalWords} words`, 20, 52);
        doc.text(`Summary: ${stats.summarySentences} sentences, ${stats.summaryWords} words`, 20, 58);
        doc.text(`Compression: ${stats.compressionRatio}%`, 20, 64);

        // Add keywords
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Keywords:', 20, 78);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);

        const keywordsText = currentSummaryResult.keywords
            .map(k => `${k.word} (${k.frequency})`)
            .join(', ');

        const keywordsLines = doc.splitTextToSize(keywordsText, 170);
        doc.text(keywordsLines, 20, 85);

        // Add summary
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        const summaryY = 85 + (keywordsLines.length * 5) + 8;
        doc.text('Summary:', 20, summaryY);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);

        const summaryText = currentSummaryResult.summary;
        const summaryLines = doc.splitTextToSize(summaryText, 170);

        let currentY = summaryY + 7;
        const pageHeight = doc.internal.pageSize.height;

        summaryLines.forEach(line => {
            if (currentY > pageHeight - 20) {
                doc.addPage();
                currentY = 20;
            }
            doc.text(line, 20, currentY);
            currentY += 5;
        });

        // Save PDF
        doc.save(`summary_${Date.now()}.pdf`);

        showNotification('Summary exported as PDF!', 'success');
    } catch (err) {
        showNotification(`Error creating PDF: ${err.message}`, 'error');
    }
});

/**
 * Copy summary to clipboard
 */
copySummaryBtn.addEventListener('click', async () => {
    if (!currentSummaryResult) {
        showNotification('Generate a summary first!', 'error');
        return;
    }

    try {
        const content = generateExportContent(currentSummaryResult);
        await navigator.clipboard.writeText(content);
        showNotification('Summary copied to clipboard!', 'success');
    } catch (err) {
        showNotification('Failed to copy to clipboard', 'error');
    }
});

/**
 * Generate content for export
 */
function generateExportContent(result) {
    let content = '=== TEXT SUMMARY ===\n\n';
    content += `Generated: ${new Date().toLocaleString()}\n\n`;

    content += '--- STATISTICS ---\n';
    content += `Original: ${result.stats.originalSentences} sentences, ${result.stats.originalWords} words\n`;
    content += `Summary: ${result.stats.summarySentences} sentences, ${result.stats.summaryWords} words\n`;
    content += `Compression: ${result.stats.compressionRatio}%\n\n`;

    content += '--- KEYWORDS ---\n';
    content += result.keywords.map(k => `${k.word} (${k.frequency})`).join(', ');
    content += '\n\n';

    content += '--- SUMMARY ---\n';
    content += result.summary;
    content += '\n\n';

    content += '--- END OF SUMMARY ---';

    return content;
}

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background-color: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
        max-width: 400px;
        font-weight: 500;
    `;
    notification.textContent = message;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;

    if (!document.querySelector('style[data-notification-style]')) {
        style.setAttribute('data-notification-style', 'true');
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Initialize
updateTextStats();

// Set PDF.js worker
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}
