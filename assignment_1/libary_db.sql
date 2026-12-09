CREATE TABLE publisher (
    publisher_id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    publisher_name VARCHAR(150) NOT NULL UNIQUE
);

CREATE TABLE category (
    category_id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE book (
    book_id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    isbn             VARCHAR(20) NOT NULL UNIQUE,
    title            VARCHAR(250) NOT NULL,
    edition          VARCHAR(50),
    publication_year SMALLINT CHECK (publication_year BETWEEN 1000 AND 2100),
    publisher_id     INTEGER NOT NULL,
    category_id      INTEGER NOT NULL,
    CONSTRAINT fk_book_publisher
        FOREIGN KEY (publisher_id)
        REFERENCES publisher (publisher_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_book_category
        FOREIGN KEY (category_id)
        REFERENCES category (category_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

CREATE TABLE author (
    author_id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    author_name VARCHAR(150) NOT NULL
);

-- Junction table for the many-to-many relationship between Book and Author.
CREATE TABLE book_author (
    book_id      INTEGER NOT NULL,
    author_id    INTEGER NOT NULL,
    author_order SMALLINT NOT NULL DEFAULT 1 CHECK (author_order > 0),
    CONSTRAINT pk_book_author PRIMARY KEY (book_id, author_id),
    CONSTRAINT uq_book_author_order UNIQUE (book_id, author_order),
    CONSTRAINT fk_book_author_book
        FOREIGN KEY (book_id)
        REFERENCES book (book_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_book_author_author
        FOREIGN KEY (author_id)
        REFERENCES author (author_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

CREATE TABLE library_member (
    member_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name  VARCHAR(150) NOT NULL,
    email      VARCHAR(254) NOT NULL UNIQUE,
    phone      VARCHAR(25),
    address    TEXT,
    join_date  DATE NOT NULL DEFAULT CURRENT_DATE
);

-- Each row represents one physical copy owned by the library.
CREATE TABLE book_copy (
    copy_id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    book_id        INTEGER NOT NULL,
    accession_no   VARCHAR(40) NOT NULL UNIQUE,
    shelf_location VARCHAR(80),
    CONSTRAINT fk_book_copy_book
        FOREIGN KEY (book_id)
        REFERENCES book (book_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- Each row represents one borrowing transaction (issue/return history).
CREATE TABLE book_issue (
    issue_id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    copy_id    INTEGER NOT NULL,
    member_id  INTEGER NOT NULL,
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date   DATE NOT NULL,
    return_date DATE,
    CONSTRAINT chk_due_date CHECK (due_date >= issue_date),
    CONSTRAINT chk_return_date CHECK (return_date IS NULL OR return_date >= issue_date),
    CONSTRAINT fk_book_issue_copy
        FOREIGN KEY (copy_id)
        REFERENCES book_copy (copy_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_book_issue_member
        FOREIGN KEY (member_id)
        REFERENCES library_member (member_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- A physical copy may have many historical issue records, but only one
-- unreturned (active) issue at a time.
CREATE UNIQUE INDEX uq_one_active_issue_per_copy
    ON book_issue (copy_id)
    WHERE return_date IS NULL;

-- Helpful indexes for common lookups. Primary keys and UNIQUE constraints
-- already create their own indexes.
CREATE INDEX idx_book_title ON book (title);
CREATE INDEX idx_book_issue_member ON book_issue (member_id);
CREATE INDEX idx_book_issue_copy ON book_issue (copy_id);

-- Example query: list currently issued copies, their book titles and borrowers.
SELECT
    bi.issue_id,
    b.title,
    bc.accession_no,
    lm.full_name AS borrower,
    bi.issue_date,
    bi.due_date
FROM book_issue AS bi
JOIN book_copy AS bc ON bc.copy_id = bi.copy_id
JOIN book AS b ON b.book_id = bc.book_id
JOIN library_member AS lm ON lm.member_id = bi.member_id
WHERE bi.return_date IS NULL
ORDER BY bi.due_date;


-- Normalizztion-
-- 1. 1NF: All attributes contain atomic values, and repeating or multivalued information is stored in separate records.
-- 2. 2NF: Partial dependencies are eliminated by using appropriate primary keys. The composite-key Book_Author table contains no non-key attributes.
-- 3. 3NF: Transitive dependencies are eliminated by separating Publisher, Category, Author and Member information into independent tables and connecting 
      -- them through foreign keys.