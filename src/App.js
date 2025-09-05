// src/App.js

import React, { useState, useEffect, useCallback, useMemo } from "react";
import "./App.css";

// --- Custom Hook for LocalStorage ---
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });
  const setValue = (value) => {
    const valueToStore = value instanceof Function ? value(storedValue) : value;
    setStoredValue(valueToStore);
    window.localStorage.setItem(key, JSON.stringify(valueToStore));
  };
  return [storedValue, setValue];
};

// --- Helper Data ---
const languageMap = {
  eng: "English",
  spa: "Spanish",
  fre: "French",
  ger: "German",
};
const subjectEmojis = {
  love: "❤️",
  romance: "❤️",
  "sci-fi": "🚀",
  "science fiction": "🚀",
  fantasy: "🧙",
  juvenile: "👦",
  children: "👦",
  psychological: "🧠",
  psychology: "🧠",
  horror: "👻",
  mystery: "🕵️",
  fiction: "📖",
  nonfiction: "📚",
};
const thoughts = [
  '"Books are a uniquely portable magic." - Stephen King',
  '"That\'s the thing about books. They let you travel without moving your feet." - Jhumpa Lahiri',
  '"The more that you read, the more things you will know." - Dr. Seuss',
];

// --- Child Components ---

const Header = ({ onToggleDarkMode, isDarkMode, onHistoryClick }) => (
  <header className="header">
    <div className="container header-content">
      <a
        href="/"
        className="logo-link"
        onClick={(e) => {
          e.preventDefault();
          window.location.reload();
        }}
      >
        <i
          className="fas fa-book-open"
          style={{
            color: "var(--primary)",
            fontSize: "1.5rem",
            marginRight: "0.5rem",
          }}
        ></i>
        <h1
          className="heading-font"
          style={{ fontSize: "1.25rem", fontWeight: "bold" }}
        >
          Book A Vibe
        </h1>
      </a>
      <div className="header-actions">
        <button onClick={onHistoryClick} className="icon-button">
          <i className="fas fa-history" style={{ fontSize: "1.25rem" }}></i>
        </button>
        <button onClick={onToggleDarkMode} className="theme-toggle">
          <i className={`fas fa-${isDarkMode ? "sun" : "moon"}`}></i>
        </button>
      </div>
    </div>
  </header>
);

const ThoughtsCarousel = () => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setIndex((prev) => (prev + 1) % thoughts.length),
      5000
    );
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="thoughts-container">
      {thoughts.map((thought, i) => (
        <div key={i} className={`thought-slide ${i === index ? "active" : ""}`}>
          {thought}
        </div>
      ))}
    </div>
  );
};

const HistoryPanel = ({
  isOpen,
  onClose,
  searchHistory,
  viewedBooks,
  onClearHistory,
  onViewedBook,
  onSearchFromHistory,
}) => {
  const [activeTab, setActiveTab] = useState("search");
  if (!isOpen) return null;

  return (
    <>
      <div className="history-overlay open" onClick={onClose}></div>
      <div className="history-panel card open">
        <div className="history-header">
          <h2 className="heading-font">History</h2>
          <button onClick={onClose} className="icon-button">
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="history-tabs">
          <button
            className={`history-tab ${activeTab === "search" ? "active" : ""}`}
            onClick={() => setActiveTab("search")}
          >
            Search
          </button>
          <button
            className={`history-tab ${activeTab === "viewed" ? "active" : ""}`}
            onClick={() => setActiveTab("viewed")}
          >
            Viewed
          </button>
        </div>
        <div className="history-list">
          {activeTab === "search" ? (
            searchHistory.length > 0 ? (
              searchHistory.map((query, i) => (
                <div
                  key={i}
                  className="history-item"
                  onClick={() => onSearchFromHistory(query)}
                >
                  <span className="history-item-text">{query}</span>
                  <i className="fas fa-search" style={{ color: "#9ca3af" }}></i>
                </div>
              ))
            ) : (
              <p style={{ textAlign: "center" }}>No search history.</p>
            )
          ) : viewedBooks.length > 0 ? (
            viewedBooks.map((book) => (
              <div
                key={book.key}
                className="history-item"
                onClick={() => onViewedBook(book)}
              >
                {book.cover_i && (
                  <img
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-S.jpg`}
                    alt={book.title}
                    width="40"
                    style={{ marginRight: "10px", borderRadius: "4px" }}
                  />
                )}
                <div className="history-item-text">
                  <strong style={{ fontSize: "0.9em" }}>{book.title}</strong>
                  <p style={{ fontSize: "0.8em", margin: 0, color: "#6b7280" }}>
                    {book.author_name?.join(", ")}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p style={{ textAlign: "center" }}>No viewed books.</p>
          )}
        </div>
        <button
          className="clear-history-btn"
          onClick={() => onClearHistory(activeTab)}
        >
          Clear History
        </button>
      </div>
    </>
  );
};

const SearchForm = ({ query, setQuery, filters, setFilters, onSearch }) => {
  const [advancedVisible, setAdvancedVisible] = useState(false);
  return (
    <section className="card search-box">
      <div className="search-input-group">
        <div className="search-input-wrapper">
          <i className="fas fa-search"></i>
          <input
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && onSearch()}
            placeholder="Search by title, author, or keyword..."
          />
        </div>
        <button className="search-btn" onClick={onSearch}>
          Search
        </button>
      </div>
      <div>
        <div
          className="advanced-filters-toggle"
          onClick={() => setAdvancedVisible(!advancedVisible)}
        >
          <span>Advanced Filters</span>
          <i
            className={`fas fa-chevron-${advancedVisible ? "up" : "down"}`}
          ></i>
        </div>
        {advancedVisible && (
          <div className="advanced-filters">
            <div>
              <label>Language</label>
              <select
                value={filters.language}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, language: e.target.value }))
                }
              >
                <option value="">Any</option>
                <option value="eng">English</option>
                <option value="spa">Spanish</option>
                <option value="fre">French</option>
                <option value="ger">German</option>
              </select>
            </div>
            <div>
              <label>First Publish Year</label>
              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="number"
                  placeholder="From"
                  value={filters.yearFrom}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, yearFrom: e.target.value }))
                  }
                />
                <input
                  type="number"
                  placeholder="To"
                  value={filters.yearTo}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, yearTo: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const BookCard = ({ book, onSelectBook }) => (
  <div className="book-card card" onClick={() => onSelectBook(book)}>
    <div className="book-cover">
      {book.cover_i ? (
        <img
          src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
          alt={book.title}
        />
      ) : (
        <i
          className="fas fa-book-open"
          style={{ fontSize: "2.5rem", color: "#9ca3af" }}
        ></i>
      )}
    </div>
    <div className="book-info">
      <h3>{book.title || "Unknown Title"}</h3>
      <p className="book-info-author">
        by {book.author_name ? book.author_name.join(", ") : "Unknown Author"}
      </p>
      <div className="book-meta">
        <span>
          {book.first_publish_year ? `Pub: ${book.first_publish_year}` : ""}
        </span>
        <span>
          {book.language?.[0]
            ? languageMap[book.language[0]] || book.language[0].toUpperCase()
            : ""}
        </span>
      </div>
      <div className="book-actions">
        <span className="edition-count">
          {book.edition_count ? `${book.edition_count} editions` : ""}
        </span>
        <button
          className="details-btn"
          onClick={(e) => {
            e.stopPropagation();
            onSelectBook(book);
          }}
        >
          Details{" "}
          <i className="fas fa-arrow-right" style={{ fontSize: "0.75rem" }}></i>
        </button>
      </div>
    </div>
  </div>
);

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  const pageNumbers = [];
  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, currentPage + 2);
  if (currentPage <= 3) endPage = Math.min(5, totalPages);
  if (currentPage > totalPages - 3) startPage = Math.max(1, totalPages - 4);
  for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);

  return (
    <nav className="pagination">
      <button
        className="pagination-arrow"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <i className="fas fa-chevron-left"></i>
      </button>
      {pageNumbers.map((num) => (
        <button
          key={num}
          className={`page-btn ${currentPage === num ? "active" : ""}`}
          onClick={() => onPageChange(num)}
        >
          {num}
        </button>
      ))}
      <button
        className="pagination-arrow"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        <i className="fas fa-chevron-right"></i>
      </button>
    </nav>
  );
};

const BookDetailView = ({ book, onBack }) => {
  const [details, setDetails] = useState({
    description: "Loading description...",
    subjects: book.subject || [],
  });
  const [coverIndex, setCoverIndex] = useState(0);
  const coverSizes = ["L", "M", "S"];

  useEffect(() => {
    const fetchDetails = async () => {
      if (!book.key) return;
      try {
        const res = await fetch(`https://openlibrary.org${book.key}.json`);
        const data = await res.json();
        const desc = data.description
          ? typeof data.description === "string"
            ? data.description
            : data.description.value
          : "No description available.";
        setDetails({
          description: desc,
          subjects: data.subjects || book.subject || [],
        });
      } catch (error) {
        setDetails((prev) => ({
          ...prev,
          description: "Failed to load details.",
        }));
      }
    };
    fetchDetails();
  }, [book.key, book.subject]);

  const getTag = (subject) => {
    const subjectLower = subject.toLowerCase();
    for (const [key, emoji] of Object.entries(subjectEmojis)) {
      if (subjectLower.includes(key)) {
        let tagClass = `tag-${key.split(" ")[0]}`; // e.g., tag-sci-fi
        return (
          <span key={subject} className={`tag ${tagClass}`}>
            {emoji} {subject}
          </span>
        );
      }
    }
    return (
      <span key={subject} className="tag tag-general">
        {subject}
      </span>
    );
  };

  return (
    <div>
      <button onClick={onBack} className="back-button">
        <i className="fas fa-arrow-left" style={{ marginRight: "0.5rem" }}></i>{" "}
        Back to Search
      </button>
      <div className="card detail-card-layout">
        <div className="cover-gallery-container">
          <div className="cover-gallery">
            {book.cover_i ? (
              <img
                src={`https://covers.openlibrary.org/b/id/${book.cover_i}-${coverSizes[coverIndex]}.jpg`}
                alt={`${book.title} cover`}
              />
            ) : (
              <i
                className="fas fa-book-open"
                style={{ fontSize: "4rem", color: "#9ca3af" }}
              ></i>
            )}
          </div>
          {book.cover_i && (
            <div className="cover-dots">
              {coverSizes.map((_, i) => (
                <div
                  key={i}
                  className={`cover-dot ${i === coverIndex ? "active" : ""}`}
                  onClick={() => setCoverIndex(i)}
                ></div>
              ))}
            </div>
          )}
        </div>
        <div className="detail-info">
          <h2 className="heading-font">{book.title}</h2>
          <p className="detail-author">
            by {book.author_name?.join(", ") || "Unknown Author"}
          </p>
          <h3>Subjects</h3>
          <div className="subjects-container">
            {details.subjects.length > 0 ? (
              details.subjects.slice(0, 10).map(getTag)
            ) : (
              <p>No subjects listed.</p>
            )}
          </div>
          <h3>Description</h3>
          <p>{details.description}</p>
        </div>
      </div>
    </div>
  );
};

const UpcomingFeatures = () => (
  <section className="next-version-box">
    <h2 className="heading-font">Coming Soon...</h2>
    <div>
      <span className="next-version-link">
        <i className="fas fa-user-circle" style={{ marginRight: "8px" }}></i>{" "}
        Login/Signup
      </span>
      <span className="next-version-link">
        <i className="fas fa-robot" style={{ marginRight: "8px" }}></i> AI
        Recommendations
      </span>
      <span className="next-version-link">
        <i className="fas fa-bookmark" style={{ marginRight: "8px" }}></i>{" "}
        Reading Lists
      </span>
      <span className="next-version-link">
        <i className="fas fa-cogs" style={{ marginRight: "8px" }}></i>{" "}
        Backend-Integration{" "}
      </span>
    </div>
  </section>
);

// --- Main App Component ---

function App() {
  // App State
  const [isDarkMode, setDarkMode] = useLocalStorage("darkMode", false);
  const [isHistoryOpen, setHistoryOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useLocalStorage(
    "searchHistory",
    []
  );
  const [viewedBooks, setViewedBooks] = useLocalStorage("viewedBooks", []);
  const [status, setStatus] = useState("idle"); // idle, loading, success, error, empty
  const [selectedBook, setSelectedBook] = useState(null);

  // Search & Data State
  const [query, setQuery] = useState("");
  const [allBooks, setAllBooks] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState({
    language: "",
    yearFrom: "",
    yearTo: "",
  });

  // Effects
  useEffect(() => {
    document.body.classList.toggle("dark-mode", isDarkMode);
  }, [isDarkMode]);

  // Client-side filtering logic
  const filteredBooks = useMemo(() => {
    if (!filters.language && !filters.yearFrom && !filters.yearTo)
      return allBooks;
    return allBooks.filter((book) => {
      const langMatch =
        !filters.language || book.language?.includes(filters.language);
      const yearFromMatch =
        !filters.yearFrom ||
        (book.first_publish_year &&
          book.first_publish_year >= parseInt(filters.yearFrom));
      const yearToMatch =
        !filters.yearTo ||
        (book.first_publish_year &&
          book.first_publish_year <= parseInt(filters.yearTo));
      return langMatch && yearFromMatch && yearToMatch;
    });
  }, [allBooks, filters]);

  // Data Fetching
  const performSearch = useCallback(
    async (page = 1) => {
      if (!query.trim()) return;
      setStatus("loading");
      setSelectedBook(null);
      if (page === 1)
        setSearchHistory((prev) =>
          [query, ...prev.filter((q) => q !== query)].slice(0, 10)
        );

      try {
        const res = await fetch(
          `https://openlibrary.org/search.json?title=${encodeURIComponent(
            query
          )}&page=${page}&limit=12`
        );
        const data = await res.json();
        if (data.docs && data.docs.length > 0) {
          setAllBooks(data.docs);
          setTotalPages(Math.ceil(data.numFound / 12));
          setCurrentPage(page);
          setStatus("success");
        } else {
          setAllBooks([]);
          setTotalPages(0);
          setStatus("empty");
        }
      } catch (error) {
        setStatus("error");
      }
    },
    [query, setSearchHistory]
  );

  // Event Handlers
  const handleSelectBook = (book) => {
    setViewedBooks((prev) =>
      [book, ...prev.filter((b) => b.key !== book.key)].slice(0, 10)
    );
    setSelectedBook(book);
  };
  const handleClearHistory = (tab) => {
    if (tab === "search") setSearchHistory([]);
    else setViewedBooks([]);
  };
  const handleSearchFromHistory = (term) => {
    setQuery(term);
    setHistoryOpen(false);
    // Use a timeout to allow state to update before triggering search
    setTimeout(() => document.querySelector(".search-btn").click(), 0);
  };
  const handleViewBookFromHistory = (book) => {
    setSelectedBook(book);
    setHistoryOpen(false);
  };

  const renderResults = () => {
    switch (status) {
      case "loading":
        return (
          <div className="state-container">
            <p>Loading...</p>
          </div>
        );
      case "error":
        return (
          <div className="state-container error-state">
            <i className="fas fa-exclamation-circle"></i>
            <h3>Something went wrong</h3>
            <p>Could not fetch data. Please try again.</p>
          </div>
        );
      case "empty":
        return (
          <div className="state-container empty-state">
            <i className="fas fa-book-open"></i>
            <h3>No books found</h3>
            <p>Try a different search term.</p>
          </div>
        );
      case "success":
        return filteredBooks.length > 0 ? (
          <>
            <div className="results-grid">
              {filteredBooks.map((book) => (
                <BookCard
                  key={book.key}
                  book={book}
                  onSelectBook={handleSelectBook}
                />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={performSearch}
            />
          </>
        ) : (
          <div className="state-container empty-state">
            <i className="fas fa-filter"></i>
            <h3>No books match filters</h3>
            <p>Try adjusting your advanced filters.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setDarkMode(!isDarkMode)}
        onHistoryClick={() => setHistoryOpen(true)}
      />
      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setHistoryOpen(false)}
        searchHistory={searchHistory}
        viewedBooks={viewedBooks}
        onClearHistory={handleClearHistory}
        onViewedBook={handleViewBookFromHistory}
        onSearchFromHistory={handleSearchFromHistory}
      />

      {selectedBook ? (
        <main className="main-content container">
          <BookDetailView
            book={selectedBook}
            onBack={() => setSelectedBook(null)}
          />
        </main>
      ) : (
        <>
          <ThoughtsCarousel />
          <main className="main-content container">
            <section className="hero-section">
              <h2 className="heading-font">Find Your Next Great Read</h2>
              <p>
                Discover books that match your mood, interests, and academic
                needs with our modern book discovery platform.
              </p>
            </section>
            <SearchForm
              query={query}
              setQuery={setQuery}
              filters={filters}
              setFilters={setFilters}
              onSearch={() => performSearch(1)}
            />
            <section className="results-section">{renderResults()}</section>
            <UpcomingFeatures />
          </main>
        </>
      )}
      <footer className="footer">
        <p>
          &copy; {new Date().getFullYear()} Book A Vibe. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default App;
