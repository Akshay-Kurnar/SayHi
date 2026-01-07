function start() {
  const gender = document.getElementById("gender").value;
  const age = document.getElementById("age").value;
  
  localStorage.setItem("profile", JSON.stringify({ gender, age }));
  window.location = "chat.html";
}