// Login logic
document.getElementById("login-btn").addEventListener("click", function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  firebase.auth().signInWithEmailAndPassword(email, password)
    .then((userCredential) => {
      // ✅ Redirect to chatbot page
      window.location.href = "chat.html";
    })
    .catch((error) => {
      document.getElementById("message").innerText = error.message;
    });
});

// Register logic
document.getElementById("register-btn").addEventListener("click", function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  firebase.auth().createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      document.getElementById("message").innerText = "Registration successful!";
    })
    .catch((error) => {
      document.getElementById("message").innerText = error.message;
    });
});
