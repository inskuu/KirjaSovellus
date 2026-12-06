// Lataa kirjat sivun avautuessa
document.addEventListener("DOMContentLoaded", () => {
    loadBooks();
});


// =========================
// HAE KIRJAN TIEDOT FINNASTA
// =========================

async function fetchBookFromFinna(isbn) {
    try {

        const response = await fetch(
            `https://api.finna.fi/v1/search?lookfor=${isbn}&type=AllFields&limit=1`
        );

        const data = await response.json();

        if (!data.records || data.records.length === 0) {
            return null;
        }

        const book = data.records[0];

        return {
            isbn: isbn,
            title: book.title || "Tuntematon nimi",
            author:
                book.nonPresenterAuthors?.[0]?.name ||
                "Tuntematon tekijä",
            readDate: new Date().toLocaleDateString("fi-FI")
        };

    } catch (error) {

        console.error("Finna-haku epäonnistui:", error);
        return null;
    }
}


// =========================
// LISÄÄ KIRJA
// =========================

async function addBook() {

    const isbn = document
        .getElementById("isbnInput")
        .value
        .trim();

    if (!isbn) {
        alert("Anna ISBN-numero.");
        return;
    }

    let books =
        JSON.parse(
            localStorage.getItem("books")
        ) || [];

    const alreadyExists =
        books.some(
            book => book.isbn === isbn
        );

    if (alreadyExists) {
        alert("Kirja on jo tallennettu.");
        return;
    }

    const bookData =
        await fetchBookFromFinna(isbn);

    if (!bookData) {
        alert("Kirjaa ei löytynyt Finnasta.");
        return;
    }

    console.log("Tallennetaan:", bookData);

    books.push(bookData);

    localStorage.setItem(
        "books",
        JSON.stringify(books)
    );

    document.getElementById("isbnInput").value = "";

    loadBooks();

    alert(`Kirja "${bookData.title}" tallennettu.`);
}


// =========================
// TARKISTA KIRJA
// =========================

function checkBook() {

    const isbn = document
        .getElementById("checkInput")
        .value
        .trim();

    const books =
        JSON.parse(
            localStorage.getItem("books")
        ) || [];

    const book =
        books.find(
            b => b.isbn === isbn
        );

    const result =
        document.getElementById("result");

    if (book) {

        result.innerHTML = `
            ✅ Olet lukenut tämän kirjan<br><br>
            <strong>${book.title || "Tuntematon nimi"}</strong><br>
            ${book.author || "Tuntematon tekijä"}<br>
            Luettu: ${book.readDate || "Ei tiedossa"}
        `;

        result.style.color = "green";

    } else {

        result.innerHTML =
            "❌ Et ole lukenut tätä kirjaa";

        result.style.color = "red";
    }
}


// =========================
// POISTA KIRJA
// =========================

function deleteBook(isbn) {

    if (!confirm("Haluatko varmasti poistaa kirjan?")) {
        return;
    }

    let books =
        JSON.parse(
            localStorage.getItem("books")
        ) || [];

    books = books.filter(
        book => book.isbn !== isbn
    );

    localStorage.setItem(
        "books",
        JSON.stringify(books)
    );

    loadBooks();
}


// =========================
// NÄYTÄ KIRJAT
// =========================

function loadBooks() {

    const books =
        JSON.parse(
            localStorage.getItem("books")
        ) || [];

    const list =
        document.getElementById("bookList");

    list.innerHTML = "";

    if (books.length === 0) {

        list.innerHTML =
            "<li>Ei tallennettuja kirjoja.</li>";

        return;
    }

    books.forEach(book => {

        if (!book || !book.isbn) {
            return;
        }

        const li =
            document.createElement("li");

        li.classList.add("book-card");

        li.innerHTML = `
            <strong>${book.title || "Tuntematon nimi"}</strong><br>
            ${book.author || "Tuntematon tekijä"}<br>
            ISBN: ${book.isbn}<br>
            Luettu: ${book.readDate || "Ei tiedossa"}<br><br>

            <button
                class="delete-btn"
                onclick="deleteBook('${book.isbn}')">
                🗑️ Poista kirja
            </button>
        `;

        list.appendChild(li);
    });
}