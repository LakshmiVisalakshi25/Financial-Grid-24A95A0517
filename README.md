# Financial Data Grid with 1 Million Row Virtualization

## Overview

This project is a high-performance financial transaction grid capable of handling 1,000,000 records using custom virtual scrolling (windowing) built from scratch.

The application renders only the visible rows plus a small buffer, keeping DOM node count low and ensuring smooth performance.

---

## Features

* 1,000,000 transaction support
* Custom virtualization implementation
* Debug performance panel
* Sorting by amount
* Merchant filtering (debounced)
* Quick status filters
* Single row selection
* Multi-row selection (Ctrl/Cmd)
* Inline cell editing
* Column pinning
* Dockerized deployment

---

## Tech Stack

* React
* Vite
* JavaScript
* CSS
* Docker
* Nginx

---

## Installation

```bash
npm install
```

Generate dataset:

```bash
npm run generate-data
```

Start development server:

```bash
npm run dev
```

---

## Docker

Build and run:

```bash
docker compose up --build
```

Application URL:

```text
http://localhost:8080
```

---

## Virtualization Strategy

The application uses manual virtualization.

### Approach

1. Fixed row height.
2. Scroll container with a full-height spacer.
3. Visible window calculated from scroll position.
4. Only visible rows are rendered.
5. Rows positioned using translateY().

### Benefits

* Low DOM node count
* Reduced memory usage
* Smooth scrolling
* Scales to millions of rows

---

## Performance Optimizations

* useMemo for filtering
* useMemo for sorting
* useMemo for visible row calculations
* Debounced filters
* Constant DOM size
* GPU-accelerated translateY positioning

---

## Testing

Verify:

* DOM rows remain below 100.
* Sorting updates visible rows.
* Filters update result count.
* Selection works.
* Editing works.
* Column pinning works.
* Debug panel updates during scrolling.
