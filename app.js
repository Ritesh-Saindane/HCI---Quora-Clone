// Data - Questions and Spaces
const questionsData = [
  {
    id: 1,
    text: 'What are the key principles of Human-Computer Interaction?',
    author: 'Sarah Johnson',
    timestamp: '2d ago',
    upvotes: 245,
    answers: 12,
    topics: ['HCI', 'Design', 'Usability'],
    preview_answer: "HCI principles include Norman's design principles (visibility, feedback, constraints, mapping), Nielsen's usability heuristics (consistency, error prevention, recognition over recall), and Shneiderman's golden rules..."
  },
  {
    id: 2,
    text: 'How does Fitts\' Law apply to UI design?',
    author: 'Michael Chen',
    timestamp: '3d ago',
    upvotes: 189,
    answers: 8,
    topics: ['Fitts Law', 'UI Design', 'UX'],
    preview_answer: "Fitts' Law states that the time to acquire a target is a function of distance and size. In UI design, this means important buttons should be large and close to where users expect them..."
  },
  {
    id: 3,
    text: 'What is the difference between usability and user experience?',
    author: 'Emma Wilson',
    timestamp: '5d ago',
    upvotes: 167,
    answers: 15,
    topics: ['Usability', 'UX', 'Design'],
    preview_answer: 'Usability focuses on effectiveness, efficiency, and satisfaction in completing tasks. User experience is broader, encompassing emotions, perceptions, and responses during the entire interaction...'
  }
];

const spacesData = [
  { name: 'HCI Design', followers: '45.2K' },
  { name: 'UX Research', followers: '38.9K' },
  { name: 'Product Design', followers: '52.1K' },
  { name: 'Interface Design', followers: '29.5K' }
];

// State management (in-memory, no localStorage)
const state = {
  questions: questionsData.map(q => ({
    ...q,
    userVote: null, // null, 'up', or 'down'
    currentUpvotes: q.upvotes,
    userAnswers: []
  })),
  followedSpaces: []
};

// Initialize app
function init() {
  renderQuestions();
  renderSpaces();
  attachNavListeners();
  attachSearchListener();
}

// Render questions
function renderQuestions() {
  const mainFeed = document.getElementById('mainFeed');
  mainFeed.innerHTML = '';

  state.questions.forEach(question => {
    const card = createQuestionCard(question);
    mainFeed.appendChild(card);
  });
}

// Create question card
function createQuestionCard(question) {
  const card = document.createElement('div');
  card.className = 'question-card';
  card.dataset.questionId = question.id;

  const initials = question.author.split(' ').map(n => n[0]).join('');

  card.innerHTML = `
    <div class="question-header">
      <div class="question-avatar">${initials}</div>
      <div class="question-meta">
        <span class="question-author">${question.author}</span>
        <span>•</span>
        <span>${question.timestamp}</span>
      </div>
    </div>
    
    <h2 class="question-text">${question.text}</h2>
    
    <div class="question-topics">
      ${question.topics.map(topic => `<span class="topic-tag">${topic}</span>`).join('')}
    </div>
    
    <div class="preview-answer">
      <p class="preview-answer-text collapsed">${question.preview_answer}</p>
      <button class="read-more-btn">Read More</button>
    </div>
    
    <div class="question-actions">
      <div class="vote-group">
        <button class="vote-btn upvote-btn ${question.userVote === 'up' ? 'active' : ''}" title="Upvote (Fitts' Law: Large target)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 4l8 8h-6v8h-4v-8H4z"/>
          </svg>
        </button>
        <span class="vote-count">${question.currentUpvotes}</span>
        <button class="vote-btn downvote-btn ${question.userVote === 'down' ? 'active' : ''}" title="Downvote">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 20l-8-8h6V4h4v8h6z"/>
          </svg>
        </button>
      </div>
      <button class="answer-btn">Answer</button>
    </div>
    
    <div class="answer-form" style="display: none;"></div>
    <div class="user-answers"></div>
  `;

  // Attach event listeners
  attachQuestionListeners(card, question);

  // Render existing user answers
  if (question.userAnswers.length > 0) {
    renderUserAnswers(card, question);
  }

  return card;
}

// Attach question listeners
function attachQuestionListeners(card, question) {
  // Read More button
  const readMoreBtn = card.querySelector('.read-more-btn');
  const previewText = card.querySelector('.preview-answer-text');
  
  readMoreBtn.addEventListener('click', () => {
    if (previewText.classList.contains('collapsed')) {
      previewText.classList.remove('collapsed');
      readMoreBtn.textContent = 'Show Less';
    } else {
      previewText.classList.add('collapsed');
      readMoreBtn.textContent = 'Read More';
    }
  });

  // Upvote button
  const upvoteBtn = card.querySelector('.upvote-btn');
  upvoteBtn.addEventListener('click', () => {
    handleVote(question, 'up', card);
  });

  // Downvote button
  const downvoteBtn = card.querySelector('.downvote-btn');
  downvoteBtn.addEventListener('click', () => {
    handleVote(question, 'down', card);
  });

  // Answer button
  const answerBtn = card.querySelector('.answer-btn');
  const answerForm = card.querySelector('.answer-form');
  
  answerBtn.addEventListener('click', () => {
    if (answerForm.style.display === 'none') {
      showAnswerForm(answerForm, question, card);
    } else {
      answerForm.style.display = 'none';
    }
  });
}

// Handle vote
function handleVote(question, voteType, card) {
  const voteCount = card.querySelector('.vote-count');
  const upvoteBtn = card.querySelector('.upvote-btn');
  const downvoteBtn = card.querySelector('.downvote-btn');

  // Visual feedback - immediate response (Nielsen's visibility)
  if (question.userVote === voteType) {
    // Remove vote
    question.userVote = null;
    question.currentUpvotes = question.upvotes;
    upvoteBtn.classList.remove('active');
    downvoteBtn.classList.remove('active');
  } else {
    // New vote
    const previousVote = question.userVote;
    question.userVote = voteType;
    
    if (voteType === 'up') {
      if (previousVote === 'down') {
        question.currentUpvotes = question.upvotes + 2;
      } else {
        question.currentUpvotes = question.upvotes + 1;
      }
      upvoteBtn.classList.add('active');
      downvoteBtn.classList.remove('active');
    } else {
      if (previousVote === 'up') {
        question.currentUpvotes = question.upvotes - 2;
      } else {
        question.currentUpvotes = question.upvotes - 1;
      }
      downvoteBtn.classList.add('active');
      upvoteBtn.classList.remove('active');
    }
  }

  // Update display
  voteCount.textContent = question.currentUpvotes;
}

// Show answer form
function showAnswerForm(answerForm, question, card) {
  answerForm.style.display = 'block';
  answerForm.innerHTML = `
    <textarea class="answer-textarea" placeholder="Write your answer..." id="answer-textarea-${question.id}"></textarea>
    <div class="answer-form-actions">
      <button class="submit-answer-btn">Submit Answer</button>
      <button class="cancel-btn">Cancel</button>
    </div>
  `;

  const textarea = answerForm.querySelector('.answer-textarea');
  const submitBtn = answerForm.querySelector('.submit-answer-btn');
  const cancelBtn = answerForm.querySelector('.cancel-btn');

  // Focus textarea (Shneiderman: reduce short-term memory load)
  textarea.focus();

  // Submit answer
  submitBtn.addEventListener('click', () => {
    const answerText = textarea.value.trim();
    if (answerText) {
      addUserAnswer(question, answerText, card);
      answerForm.style.display = 'none';
    }
  });

  // Cancel
  cancelBtn.addEventListener('click', () => {
    answerForm.style.display = 'none';
  });
}

// Add user answer
function addUserAnswer(question, answerText, card) {
  const newAnswer = {
    author: 'You',
    time: 'Just now',
    text: answerText
  };

  question.userAnswers.push(newAnswer);
  renderUserAnswers(card, question);
}

// Render user answers
function renderUserAnswers(card, question) {
  const answersContainer = card.querySelector('.user-answers');
  answersContainer.innerHTML = '';

  question.userAnswers.forEach(answer => {
    const answerDiv = document.createElement('div');
    answerDiv.className = 'answer-item';
    answerDiv.innerHTML = `
      <div class="answer-header">
        <span class="answer-author">${answer.author}</span>
        <span>•</span>
        <span class="answer-time">${answer.time}</span>
      </div>
      <p class="answer-text">${answer.text}</p>
    `;
    answersContainer.appendChild(answerDiv);
  });
}

// Render spaces
function renderSpaces() {
  const spacesList = document.getElementById('spacesList');
  spacesList.innerHTML = '';

  spacesData.forEach((space, index) => {
    const spaceDiv = document.createElement('div');
    spaceDiv.className = 'space-item';
    spaceDiv.innerHTML = `
      <div class="space-info">
        <div class="space-name">${space.name}</div>
        <div class="space-followers">${space.followers} followers</div>
      </div>
      <button class="follow-btn ${state.followedSpaces.includes(index) ? 'following' : ''}">
        ${state.followedSpaces.includes(index) ? 'Following' : 'Follow'}
      </button>
    `;

    const followBtn = spaceDiv.querySelector('.follow-btn');
    followBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFollowSpace(index, followBtn);
    });

    spacesList.appendChild(spaceDiv);
  });
}

// Toggle follow space
function toggleFollowSpace(spaceIndex, button) {
  const index = state.followedSpaces.indexOf(spaceIndex);
  
  if (index > -1) {
    // Unfollow
    state.followedSpaces.splice(index, 1);
    button.classList.remove('following');
    button.textContent = 'Follow';
  } else {
    // Follow
    state.followedSpaces.push(spaceIndex);
    button.classList.add('following');
    button.textContent = 'Following';
  }
}

// Attach navigation listeners
function attachNavListeners() {
  const navItems = document.querySelectorAll('.nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      // Visual feedback (consistency principle)
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      // In a real app, this would navigate to different pages
      const navType = item.dataset.nav;
      console.log(`Navigating to: ${navType}`);
    });
  });
}

// Attach search listener
function attachSearchListener() {
  const searchInput = document.getElementById('searchInput');
  
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    console.log(`Searching for: ${query}`);
    
    // Simple search - filter questions by text
    if (query) {
      const filtered = state.questions.filter(q => 
        q.text.toLowerCase().includes(query) ||
        q.topics.some(t => t.toLowerCase().includes(query))
      );
      
      // Show filtered results
      const mainFeed = document.getElementById('mainFeed');
      mainFeed.innerHTML = '';
      
      if (filtered.length === 0) {
        mainFeed.innerHTML = '<p style="text-align: center; color: var(--color-text-secondary); padding: 40px;">No questions found</p>';
      } else {
        filtered.forEach(question => {
          const card = createQuestionCard(question);
          mainFeed.appendChild(card);
        });
      }
    } else {
      // Show all questions
      renderQuestions();
    }
  });
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

console.log('Quora interface loaded!');
console.log('HCI Principles implemented:');
console.log('- Fitts\' Law: Large clickable buttons (vote buttons, answer button)');
console.log('- Nielsen\'s Visibility: Immediate visual feedback on votes');
console.log('- Shneiderman\'s Consistency: Uniform card design and interactions');
console.log('- Recognition over Recall: Visual icons and clear labels');
console.log('- Clear visual hierarchy: Question prominence and action visibility');