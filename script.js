const API = "http://localhost:4000";

/* -----------------------------------------
   REGISTER
----------------------------------------- */
async function registerUser() {
    const name = document.getElementById("regName").value;
    const phone = document.getElementById("regPhone").value;
    const location = document.getElementById("regLocation").value;
    const password = document.getElementById("regPassword").value;

    if (!name || !phone || !location || !password) {
        alert("Fill all fields!");
        return;
    }

    const res = await fetch(`${API}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, location, password })
    });

    const data = await res.json();
    if (data.error) return alert(data.error);

    alert("Registered Successfully");
    window.location.href = "login.html";
}

/* -----------------------------------------
   LOGIN
----------------------------------------- */
async function loginUser() {
    const phone = document.getElementById("loginPhone").value;
    const password = document.getElementById("loginPassword").value;

    if (!phone || !password) {
        alert("Enter both phone and password");
        return;
    }

    const res = await fetch(`${API}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password })
    });

    const data = await res.json();
    if (data.error) return alert(data.error);

    localStorage.setItem("loggedUser", JSON.stringify(data.user));
    window.location.href = "index.html";
}

/* -----------------------------------------
   ADD EQUIPMENT
----------------------------------------- */
async function addEquipment() {
    const user = JSON.parse(localStorage.getItem("loggedUser"));
    if (!user) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    const name = document.getElementById("equipName").value;
    const location = document.getElementById("equipLocation").value;
    const price = document.getElementById("equipPrice").value;
    const desc = document.getElementById("equipDesc").value;
    const photo = document.getElementById("equipPhoto").files[0];

    if (!name || !location || !price) {
        alert("Fill required fields!");
        return;
    }

    const formData = new FormData();
    formData.append("owner_id", user.id);
    formData.append("name", name);
    formData.append("location", location);
    formData.append("price", price);
    formData.append("description", desc);
    if (photo) formData.append("photo", photo);

    const res = await fetch(`${API}/api/equipment`, {
        method: "POST",
        body: formData
    });

    const data = await res.json();
    if (data.error) return alert(data.error);

    alert("Equipment Added Successfully!");
    window.location.href = "equipment_list.html";
}

/* -----------------------------------------
   DISPLAY EQUIPMENT LIST
----------------------------------------- */
async function displayEquipment() {
    const q = document.getElementById("searchBox")?.value || "";

    const res = await fetch(`${API}/api/equipment?q=${q}`);
    const data = await res.json();

    // Important: store array globally so Book Now works
    window.equipmentList = data.equipment;

    const container = document.getElementById("equipmentContainer");
    container.innerHTML = "";

    data.equipment.forEach(e => {
        const card = document.createElement("div");
        card.className = "card";

        const img = e.photo_path
            ? `<img src="http://localhost:4000${e.photo_path}">`
            : `<img src="images/noimage.png">`;

        card.innerHTML = `
            ${img}
            <h3>${e.name}</h3>
            <p>${e.description || ""}</p>
            <p><b>Location:</b> ${e.location}</p>
            <p><b>Price/day:</b> ₹${e.price}</p>
            <button class="btn" onclick="startBooking(${e.id})">Book Now</button>
        `;

        container.appendChild(card);
    });
}

/* -----------------------------------------
   BOOKING: SAVE SELECTED EQUIPMENT
----------------------------------------- */
function startBooking(id) {
    if (!window.equipmentList) {
        alert("Please wait, equipment still loading.");
        return;
    }

    const equip = window.equipmentList.find(item => item.id === id);

    if (!equip) {
        alert("Equipment not found.");
        return;
    }

    localStorage.setItem("selectedEquipment", JSON.stringify(equip));
    window.location.href = "booking.html";
}

/* -----------------------------------------
   BOOKING PAGE LOAD DETAILS
----------------------------------------- */
function loadBookingDetails() {
    const equip = JSON.parse(localStorage.getItem("selectedEquipment"));
    if (!equip) return;

    document.getElementById("equipInfo").innerHTML = `
        <h3>${equip.name}</h3>
        <p><b>Description:</b> ${equip.description}</p>
        <p><b>Location:</b> ${equip.location}</p>
        <p><b>Price/day:</b> ₹${equip.price}</p>
    `;
}

/* -----------------------------------------
   CONFIRM BOOKING
----------------------------------------- */
async function confirmBooking() {
    alert("Booking Confirmed!");
    window.location.href = "equipment_list.html";
}
