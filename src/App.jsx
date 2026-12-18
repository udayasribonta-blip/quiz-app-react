import { useState } from 'react';
import './App.css';
import questions from './questions';

const stars = Array.from({ length: 95 }, (_, index) => {
  const fraction = (seed) => {
    const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  return {
    left: `${fraction(index + 1) * 100}%`,
    top: `${fraction(index + 103) * 100}%`,
    size: index % 9 === 0 ? 4 : index % 3 === 0 ? 2.5 : 1.5,
    delay: `${-fraction(index + 207) * 7}s`,
  };
});

function App() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState(() => questions.map(() => ''));
  const [checkedQuestions, setCheckedQuestions] = useState(() =>
    questions.map(() => false)
  );
  const [showResult, setShowResult] = useState(false);

  const current = questions[currentQuestion];
  const selectedAnswer = answers[currentQuestion];
  const isChecked = checkedQuestions[currentQuestion];

  function selectAnswer(answer) {
    setAnswers((previousAnswers) =>
      previousAnswers.map((item, index) =>
        index === currentQuestion ? answer : item
      )
    );

    setCheckedQuestions((previousChecked) =>
      previousChecked.map((checked, index) =>
        index === currentQuestion ? false : checked
      )
    );
  }

  function handleContinue() {
    if (!isChecked) {
      if (selectedAnswer === '') {
        window.alert('Please select an answer.');
        return;
      }

      setCheckedQuestions((previousChecked) =>
        previousChecked.map((checked, index) =>
          index === currentQuestion ? true : checked
        )
      );
      return;
    }

    if (currentQuestion === questions.length - 1) {
      setShowResult(true);
    } else {
      setCurrentQuestion((previousQuestion) => previousQuestion + 1);
    }
  }

  function goToPreviousQuestion() {
    if (currentQuestion > 0) {
      setCurrentQuestion((previousQuestion) => previousQuestion - 1);
    }
  }

  function restartQuiz() {
    setCurrentQuestion(0);
    setAnswers(questions.map(() => ''));
    setCheckedQuestions(questions.map(() => false));
    setShowResult(false);
  }

  const score = answers.reduce(
    (total, answer, index) =>
      answer === questions[index].answer ? total + 1 : total,
    0
  );

  const percentage = Math.round((score / questions.length) * 100);
  const progress = showResult
    ? 100
    : ((currentQuestion + 1) / questions.length) * 100;

  const topicResults = questions.reduce((results, question, index) => {
    const topic = question.topic || 'Other';

    if (!results[topic]) {
      results[topic] = { total: 0, correct: 0 };
    }

    results[topic].total += 1;

    if (answers[index] === question.answer) {
      results[topic].correct += 1;
    }

    return results;
  }, {});

  return (
    <main className="page">
      <div className="space-background" aria-hidden="true">
        <div className="star-orbit">
          {stars.map((star, index) => (
            <i
              className={index % 9 === 0 ? 'star star-bright' : 'star'}
              key={index}
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      </div>
      <section className="quiz-card">
        <header className="quiz-header">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none">
              <ellipse cx="24" cy="24" rx="19" ry="7.5" />
              <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)" />
              <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(120 24 24)" />
              <circle cx="24" cy="24" r="3.4" fill="currentColor" stroke="none" />
            </svg>
          </div>

          <div>
            <p className="eyebrow">REACT LEARNING CHALLENGE</p>
            <h1>React Mastery</h1>
          </div>

          <div className="question-total">{questions.length} QUESTIONS</div>
        </header>

        <div className="progress-area">
          <div className="progress-label">
            <span>{showResult ? 'Quiz complete' : 'Your progress'}</span>
            <span>
              {showResult ? questions.length : currentQuestion + 1} / {questions.length}
            </span>
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={Math.round(progress)}
          >
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {showResult ? (
          <div className="result-panel">
            <p className="eyebrow">YOUR RESULTS</p>
            <h2>Nice work finishing the quiz!</h2>

            <div className="score-circle">
              <strong>{percentage}%</strong>
              <span>{score} of {questions.length} correct</span>
            </div>

            <h3 className="topic-results-title">Results by topic</h3>

            <div className="topic-results">
              {Object.entries(topicResults).map(([topic, result]) => (
                <div className="topic-result" key={topic}>
                  <span>{topic}</span>
                  <strong>{result.correct} / {result.total}</strong>
                </div>
              ))}
            </div>

            <button className="primary-button" onClick={restartQuiz}>
              Try again
            </button>
          </div>
        ) : (
          <div className="question-panel" key={currentQuestion}>
            <div className="question-meta">
              <span className="question-number">
                QUESTION {String(currentQuestion + 1).padStart(2, '0')}
              </span>
              <span className="topic-chip">{current.topic || 'React'}</span>
            </div>

            <h2 className="question-title">{current.question}</h2>

            <div className="options-list">
              {current.options.map((option, index) => {
                const isCorrectOption = option === current.answer;
                const isWrongSelection =
                  isChecked &&
                  selectedAnswer === option &&
                  option !== current.answer;

                let optionClass = 'answer-option';

                if (selectedAnswer === option) optionClass += ' selected';
                if (isChecked && isCorrectOption) optionClass += ' correct';
                if (isWrongSelection) optionClass += ' incorrect';

                return (
                  <label className={optionClass} key={option}>
                    <input
                      type="radio"
                      name={`question-${currentQuestion}`}
                      value={option}
                      checked={selectedAnswer === option}
                      onChange={() => selectAnswer(option)}
                    />

                    <span className="option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>

                    <span className="option-text">{option}</span>
                  </label>
                );
              })}
            </div>

            {isChecked && (
              <div
                className={`answer-feedback ${
                  selectedAnswer === current.answer ? 'feedback-correct' : 'feedback-incorrect'
                }`}
                role="status"
              >
                {selectedAnswer === current.answer ? (
                  <span>Correct! Great job.</span>
                ) : (
                  <span>
                    Not quite. The correct answer is: <strong>{current.answer}</strong>
                  </span>
                )}
              </div>
            )}

            <div className="button-row">
              <button
                className="secondary-button"
                onClick={goToPreviousQuestion}
                disabled={currentQuestion === 0}
              >
                Previous
              </button>

              <button className="primary-button" onClick={handleContinue}>
                {!isChecked
                  ? 'Check answer'
                  : currentQuestion === questions.length - 1
                    ? 'Finish quiz'
                    : 'Next question'}
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
