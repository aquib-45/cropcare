async function saveCrop(event) {
  event.preventDefault();

  const crop = {
    name: document.getElementById("name").value,
    date: document.getElementById("date").value,
    seedType: document.getElementById("seed").value,
    seedVariety: document.getElementById("seedvariety").value,
    fertilizerType: document.getElementById("fertilizer").value,
    grade: document.getElementById("grade").value,
    pesticideType: document.getElementById("pesticide").value,
    productName: document.getElementById("prname").value,
    method: document.getElementById("method").value,
    hasDisease: document.querySelector("input[name='hasDisease']:checked").value === "yes",
    diseaseName: document.getElementById("diseaseName").value,
    fromDate: document.getElementById("fromDate").value,
    toDate: document.getElementById("toDate").value,
    description: document.getElementById("description").value
  };

  const res = await fetch("http://localhost:5000/add-crop", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(crop)
  });

  const data = await res.json();
  alert(data.message);
  window.location.href = "dashboard.html";
}