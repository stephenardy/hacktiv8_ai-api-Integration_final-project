const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

// This will hold the conversation history.
// The backend is already set up to handle a series of messages for context.
const messages = [];

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add user's message to the chat box and history
  appendMessage("user", userMessage);
  messages.push({ role: "user", content: userMessage });
  input.value = "";

  // 2. Show a temporary "Thinking..." bot message
  const thinkingMessageElement = appendMessage("bot", "Gemini is thinking...");
  thinkingMessageElement.classList.add("thinking");

  try {
    // 3. Send the user's message to the backend
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      // Send the whole conversation history for context
      body: JSON.stringify({
        messages: messages,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const errorMessage =
        errorData?.error || `Server error: ${response.status}`;
      throw new Error(errorMessage);
    }

    const data = await response.json();

    // 4. Replace "Thinking..." with the AI's reply
    if (data && data.result) {
      thinkingMessageElement.textContent = data.result;
      // Add AI response to history
      messages.push({ role: "model", content: data.result });
    } else {
      thinkingMessageElement.textContent = "Sorry, no response received.";
      thinkingMessageElement.classList.add("error");
    }
  } catch (error) {
    console.error("Error:", error);
    // 5. Handle errors
    thinkingMessageElement.textContent = `Failed to get response from server.`;
    thinkingMessageElement.classList.add("error");
  } finally {
    thinkingMessageElement.classList.remove("thinking");
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
