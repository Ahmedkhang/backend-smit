/**
 * Utility functions to simulate AI-driven request analysis.
 * In a real application, these would call actual AI services.
 */

/**
 * @desc    Simulates AI detection of request category based on keywords.
 * @param   {string} title - The title of the request.
 * @param   {string} description - The description of the request.
 * @returns {string} The detected category (e.g., "Technical", "Academic", "Career", "Health", "Other").
 */
const detectCategory = (title, description) => {
  const lowerTitle = title.toLowerCase();
  const lowerDescription = description.toLowerCase();
  const combinedText = `${lowerTitle} ${lowerDescription}`;

  // Define keywords for each category
  const keywords = {
    Technical: ['code', 'bug', 'script', 'database', 'api', 'server', 'frontend', 'backend', 'software', 'programming', 'error', 'fix', 'deploy', 'network', 'crash', 'function', 'method', 'class', 'object', 'algorithm', 'data structure', 'html', 'css', 'javascript', 'python', 'java', 'node', 'express', 'mongo', 'react', 'angular', 'vue'],
    Academic: ['learn', 'study', 'teach', 'tutor', 'school', 'university', 'college', 'course', 'homework', 'assignment', 'research', 'thesis', 'professor', 'lecture', 'exam', 'grade', 'project', 'essay', 'dissertation'],
    Career: ['job', 'interview', 'resume', 'cv', 'application', 'promotion', 'salary', 'career', 'hire', 'employee', 'manager', 'professional', 'networking', 'work', 'skill', 'opportunity', 'internship', 'recruiting', 'hr'],
    Health: ['doctor', 'hospital', 'sick', 'ill', 'medicine', 'health', 'wellness', 'therapy', 'pain', 'injury', 'symptoms', 'nurse', 'clinic', 'mental health', 'fitness', 'diet', 'nutrition', 'virus', 'disease', 'psychology'],
  };

  // Check for keywords in order of specificity or preference
  for (const category in keywords) {
    if (keywords[category].some(keyword => combinedText.includes(keyword))) {
      return category;
    }
  }

  return 'Other'; // Default category
};

/**
 * @desc    Simulates AI suggestion of relevant tags based on keywords.
 * @param   {string} title - The title of the request.
 * @param   {string} description - The description of the request.
 * @returns {string[]} An array of 3-5 relevant tags.
 */
const suggestTags = (title, description) => {
  const lowerTitle = title.toLowerCase();
  const lowerDescription = description.toLowerCase();
  const combinedText = `${lowerTitle} ${lowerDescription}`;

  // Basic keyword extraction and filtering
  // In a real scenario, this would use NLP techniques for better keyword extraction and stemming.
  const words = combinedText.match(/\b\w+\b/g) || []; // Get all words
  const stopWords = new Set(['a', 'an', 'the', 'is', 'are', 'in', 'on', 'for', 'with', 'and', 'or', 'to', 'of', 'it', 'this', 'that', 'help', 'need', 'request', 'user', 'please', 'looking', 'trying', 'want']);

  const frequentWords = words
    .filter(word => !stopWords.has(word) && word.length > 3) // Filter stop words and short words
    .reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {});

  const sortedTags = Object.entries(frequentWords)
    .sort(([, countA], [, countB]) => countB - countA) // Sort by frequency
    .slice(0, 5) // Take top 5
    .map(([word]) => word);

  return sortedTags.length > 0 ? sortedTags : ['general']; // Return tags or a default tag
};

/**
 * @desc    Simulates AI detection of urgency based on keywords.
 * @param   {string} title - The title of the request.
 * @param   {string} description - The description of the request.
 * @returns {string} The detected urgency level ("High", "Medium", "Low").
 */
const detectUrgency = (title, description) => {
  const lowerTitle = title.toLowerCase();
  const lowerDescription = description.toLowerCase();
  const combinedText = `${lowerTitle} ${lowerDescription}`;

  // Define keywords for urgency levels
  const highUrgencyKeywords = ['urgent', 'critical', 'immediate', 'asap', 'emergency', 'cannot work', 'blocked', 'down', 'urgent'];
  const mediumUrgencyKeywords = ['soon', 'important', 'delay', 'problem', 'issue', 'task', 'need attention', 'time sensitive'];

  if (highUrgencyKeywords.some(keyword => combinedText.includes(keyword))) {
    return 'High';
  }
  if (mediumUrgencyKeywords.some(keyword => combinedText.includes(keyword))) {
    return 'Medium';
  }

  return 'Low'; // Default urgency
};

module.exports = {
  detectCategory,
  suggestTags,
  detectUrgency,
};
