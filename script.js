const db = window.db;
const collection = window.collection;
const addDoc = window.addDoc;
const getDocs = window.getDocs;
const deleteDoc = window.deleteDoc;
const doc = window.doc;



// Lataa kirjat sivun avautuessa
let db;

document.addEventListener("DOMContentLoaded", async () => {

    while (!window.db) {
        await new Promise(resolve =>
            setTimeout(resolve, 100)
        );
    }

    db = window.db;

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

    const reader = document
        .getElementById("readerInput")
        .value;

    const isbn = document
        .getElementById("isbnInput")
        .value
        .trim();

    if (reader === "") {
        alert("Valitse lukija.");
        return;
    }

    if (!isbn) {
        alert("Anna ISBN-numero.");
        return;
    }

const snapshot =
    await getDocs(
        collection(db, "books")
    );

let alreadyExists = false;

snapshot.forEach((item) => {

    const data = item.data();

    if (
        data.isbn === isbn &&
        data.reader === reader
    ) {
        alreadyExists = true;
    }

});

if (alreadyExists) {

    alert(
        `${reader} on jo merkitty tämän kirjan lukijaksi.`
    );

    return;
}

    const bookData =
        await fetchBookFromFinna(isbn);

    if (!bookData) {
        alert("Kirjaa ei löytynyt Finnasta.");
        return;
    }

    bookData.reader = reader;
    bookData.readDate =
        new Date().toLocaleDateString("fi-FI");

  await addDoc(
    collection(db, "books"),
    bookData
);

    document.getElementById("readerInput").selectedIndex = 0;
    document.getElementById("isbnInput").value = "";

    loadBooks();

    alert(`Kirja "${bookData.title}" tallennettu.`);
}


// =========================
// TARKISTA KIRJA
// =========================

async function checkBook() {

    const isbn = document
        .getElementById("checkInput")
        .value
        .trim();

const books = [];

const snapshot =
    await getDocs(
        collection(db, "books")
    );

snapshot.forEach((item) => {
    books.push(item.data());
});

const matchingBooks =
    books.filter(
        b => b.isbn === isbn
    );

    const result =
        document.getElementById("result");

if (matchingBooks.length > 0) {

    const firstBook = matchingBooks[0];

    const readers =
        matchingBooks
            .map(book => book.reader)
            .join("<br>");

    result.innerHTML = `
        ✅ Tämä kirja on jo luettu<br><br>

        <strong>${firstBook.title}</strong><br>

        Kirjailija:
        ${firstBook.author}<br><br>

        <strong>Lukijat:</strong><br>
        ${readers}
    `;

    result.style.color = "green";

} else {

    result.innerHTML =
        "❌ Tätä kirjaa ei ole vielä merkitty luetuksi.";

    result.style.color = "red";
}
}


// =========================
// POISTA KIRJA
// =========================

async function deleteBook(id) {

    if (!confirm("Haluatko varmasti poistaa kirjan?")) {
        return;
    }

    await deleteDoc(
        doc(
            db,
            "books",
            id
        )
    );

    await loadBooks();
}


// =========================
// NÄYTÄ KIRJAT
// =========================

async function loadBooks() {

const books = [];

const snapshot =
    await getDocs(
        collection(db, "books")
    );

snapshot.forEach((item) => {

    books.push({
        id: item.id,
        ...item.data()
    });

});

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
    <div class="book-title">
        ${book.title}
    </div>

    <div class="book-author">
        ${book.author || "Tuntematon"}
    </div>

    <div>
        👤 Lukija:
        ${book.reader || "Ei tiedossa"}
    </div>

    <div>
        📚 ISBN:
        ${book.isbn}
    </div>

    <div>
        📅 Luettu:
        ${book.readDate || "Ei tiedossa"}
    </div>

    <br>

    <button
        class="delete-btn"
        onclick="deleteBook('${book.id}')">
        Poista kirja
    </button>
`;

        list.appendChild(li);
    });
}

// =========================
// SKANNAA VIIVAKOODI
// =========================

function startAddScanner() {

    const scanner = new Html5QrcodeScanner(
        "addreader",
        {
            fps: 10,
            qrbox: 250
        }
    );

    scanner.render(
        (decodedText) => {

            document.getElementById("isbnInput").value =
                decodedText;

            scanner.clear();

            document.getElementById("addreader").innerHTML = "";
        },
        () => {}
    );
}
function startAddScanner() {

    const scanner = new Html5QrcodeScanner(
        "addreader",
        {
            fps: 10,
            qrbox: 250
        }
    );

    scanner.render(
        (decodedText) => {

            document.getElementById("isbnInput").value =
                decodedText;

            scanner.clear();

            document.getElementById("addreader").innerHTML = "";
        },
        () => {}
    );
}