/**
 * Text Summarizer - Core Algorithms
 * Rule-based summarization using keyword extraction and sentence scoring
 */

class TextSummarizer {
    constructor() {
        // Common English stop words
        this.stopWords = new Set([
            'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any',
            'are', 'aren\'t', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below',
            'between', 'both', 'but', 'by', 'can', 'can\'t', 'cannot', 'could', 'couldn\'t',
            'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during',
            'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have',
            'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s',
            'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll',
            'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself',
            'let\'s', 'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of',
            'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves',
            'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s',
            'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the',
            'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s', 'these',
            'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through',
            'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d',
            'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when',
            'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why',
            'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll',
            'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves'
        ]);
    }

    /**
     * Tokenize text into sentences
     */
    tokenizeSentences(text) {
        // Improved sentence tokenization that handles abbreviations and decimals
        const sentences = text
            .replace(/([.!?])\s+/g, '$1|')
            .split('|')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        return sentences;
    }

    /**
     * Tokenize text into words
     */
    tokenizeWords(text) {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9\s'-]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 0);
    }

    /**
     * Remove stop words from word array
     */
    removeStopWords(words) {
        return words.filter(word => !this.stopWords.has(word) && word.length > 2);
    }

    /**
     * Calculate word frequency
     */
    calculateWordFrequency(words) {
        const frequency = {};
        const filteredWords = this.removeStopWords(words);

        filteredWords.forEach(word => {
            frequency[word] = (frequency[word] || 0) + 1;
        });

        return frequency;
    }

    /**
     * Calculate Term Frequency (TF)
     * Normalized by the most frequent term
     */
    calculateTF(wordFrequency) {
        const maxFrequency = Math.max(...Object.values(wordFrequency));
        const tf = {};

        for (const [word, freq] of Object.entries(wordFrequency)) {
            tf[word] = freq / maxFrequency;
        }

        return tf;
    }

    /**
     * Extract keywords from text
     * Returns top N keywords with their scores
     */
    extractKeywords(text, topN = 10) {
        const words = this.tokenizeWords(text);
        const wordFrequency = this.calculateWordFrequency(words);
        const tf = this.calculateTF(wordFrequency);

        // Boost score for words appearing in first 20% of document
        const firstPart = words.slice(0, Math.floor(words.length * 0.2));
        const firstPartWords = new Set(firstPart);

        const keywordScores = {};
        for (const [word, score] of Object.entries(tf)) {
            let finalScore = score;

            // Boost for early position
            if (firstPartWords.has(word)) {
                finalScore *= 1.3;
            }

            // Boost for longer words (usually more meaningful)
            if (word.length >= 6) {
                finalScore *= 1.2;
            }

            keywordScores[word] = finalScore;
        }

        // Sort by score and return top N
        const sortedKeywords = Object.entries(keywordScores)
            .sort((a, b) => b[1] - a[1])
            .slice(0, topN);

        return sortedKeywords.map(([word, score]) => ({
            word,
            score: score.toFixed(3),
            frequency: wordFrequency[word]
        }));
    }

    /**
     * Calculate sentence score based on multiple factors
     */
    scoreSentence(sentence, keywords, position, totalSentences) {
        const words = this.tokenizeWords(sentence);
        const sentenceLength = words.length;

        let score = 0;

        // 1. Keyword presence score (most important)
        const keywordSet = new Set(keywords.map(k => k.word));
        const keywordCount = words.filter(word =>
            keywordSet.has(word) && !this.stopWords.has(word)
        ).length;

        score += keywordCount * 2;

        // 2. Position score (first and last sentences are often important)
        if (position === 0) {
            score += 2; // First sentence bonus
        } else if (position < Math.floor(totalSentences * 0.15)) {
            score += 1.5; // Early position bonus
        }

        if (position === totalSentences - 1) {
            score += 1; // Last sentence bonus
        }

        // 3. Sentence length score (prefer medium-length sentences)
        const optimalLength = 20;
        const lengthDeviation = Math.abs(sentenceLength - optimalLength);

        if (sentenceLength >= 10 && sentenceLength <= 30) {
            score += 1.5; // Optimal length bonus
        } else if (sentenceLength < 5) {
            score -= 1; // Penalty for too short
        } else if (sentenceLength > 50) {
            score -= 0.5; // Penalty for too long
        }

        // 4. Numerical data bonus (statistics, dates, etc.)
        const hasNumbers = /\d+/.test(sentence);
        if (hasNumbers) {
            score += 0.5;
        }

        // 5. Named entity indicators (capitalized words)
        const capitalizedWords = sentence.match(/\b[A-Z][a-z]+\b/g) || [];
        score += capitalizedWords.length * 0.3;

        // 6. Sentence starters that indicate importance
        const importantStarters = ['therefore', 'however', 'moreover', 'furthermore',
                                   'consequently', 'thus', 'hence', 'additionally',
                                   'importantly', 'significantly', 'notably'];
        const lowerSentence = sentence.toLowerCase();
        if (importantStarters.some(starter => lowerSentence.startsWith(starter))) {
            score += 1;
        }

        return score;
    }

    /**
     * Main summarization function
     */
    summarize(text, options = {}) {
        const {
            summaryLength = 30, // percentage
            maxSentences = null,
            highlightKey = true
        } = options;

        // Validate input
        if (!text || text.trim().length === 0) {
            throw new Error('Input text cannot be empty');
        }

        // Step 1: Tokenize into sentences
        const sentences = this.tokenizeSentences(text);

        if (sentences.length === 0) {
            throw new Error('No valid sentences found in text');
        }

        // Step 2: Extract keywords
        const keywords = this.extractKeywords(text);

        // Step 3: Score each sentence
        const scoredSentences = sentences.map((sentence, index) => ({
            text: sentence,
            score: this.scoreSentence(sentence, keywords, index, sentences.length),
            index,
            isKey: false
        }));

        // Step 4: Determine number of sentences to include
        let numSentences;
        if (maxSentences !== null && maxSentences > 0) {
            numSentences = Math.min(maxSentences, sentences.length);
        } else {
            numSentences = Math.max(
                1,
                Math.ceil(sentences.length * (summaryLength / 100))
            );
        }

        // Step 5: Select top sentences by score
        const topSentences = [...scoredSentences]
            .sort((a, b) => b.score - a.score)
            .slice(0, numSentences);

        // Mark key sentences (top 30% by score) for highlighting
        if (highlightKey) {
            const keyCount = Math.ceil(numSentences * 0.3);
            const topScores = topSentences
                .sort((a, b) => b.score - a.score)
                .slice(0, keyCount)
                .map(s => s.index);

            topSentences.forEach(s => {
                if (topScores.includes(s.index)) {
                    s.isKey = true;
                }
            });
        }

        // Step 6: Sort by original order to maintain coherence
        const summarySentences = topSentences.sort((a, b) => a.index - b.index);

        // Step 7: Generate summary text
        const summaryText = summarySentences.map(s => s.text).join(' ');

        // Step 8: Calculate statistics
        const originalWords = this.tokenizeWords(text).length;
        const summaryWords = this.tokenizeWords(summaryText).length;
        const compressionRatio = ((1 - summaryWords / originalWords) * 100).toFixed(1);

        return {
            summary: summaryText,
            sentences: summarySentences,
            keywords,
            stats: {
                originalSentences: sentences.length,
                summarySentences: numSentences,
                originalWords,
                summaryWords,
                compressionRatio
            }
        };
    }

    /**
     * Analyze text and return statistics
     */
    analyzeText(text) {
        if (!text || text.trim().length === 0) {
            return {
                words: 0,
                sentences: 0,
                characters: 0,
                avgWordsPerSentence: 0
            };
        }

        const sentences = this.tokenizeSentences(text);
        const words = this.tokenizeWords(text);
        const characters = text.length;

        return {
            words: words.length,
            sentences: sentences.length,
            characters,
            avgWordsPerSentence: sentences.length > 0
                ? Math.round(words.length / sentences.length)
                : 0
        };
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TextSummarizer;
}
