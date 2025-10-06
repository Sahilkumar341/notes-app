import { useEffect, useState } from "react";
import { auth, loginWithGoogle, logout, db } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";

function App() {
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [note, setNote] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        await fetchNotes(user.uid);
      } else {
        setUser(null);
        setNotes([]);
      }
      setIsLoggingIn(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const fetchNotes = async (uid) => {
    const q = query(collection(db, "notes"), where("uid", "==", uid));
    const querySnapshot = await getDocs(q);
    const userNotes = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setNotes(userNotes.reverse());
  };

  const addNote = async () => {
    if (!note.trim() || !user) return;
    await addDoc(collection(db, "notes"), {
      uid: user.uid,
      text: note,
      createdAt: new Date(),
    });
    setNote("");
    await fetchNotes(user.uid);
  };

  const deleteNote = async (id) => {
    await deleteDoc(doc(db, "notes", id));
    await fetchNotes(user.uid);
  };

  const handleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error(error);
      setIsLoggingIn(false);
    }
  };

  // Determine number of columns based on screen size
  const getGridColumns = () => {
    if (windowWidth < 500) return 1;
    if (windowWidth < 800) return 2;
    if (windowWidth < 1200) return 3;
    return 4;
  };

  return (
    <div
      style={{
        padding: "1.5rem",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        maxWidth: "1200px",
        margin: "0 auto",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "#fff",
        borderRadius: "10px",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "2rem" }}>📝 My Notes</h1>

      {!user ? (
        <div style={{ textAlign: "center", marginTop: "3rem" }}>
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            style={{
              padding: "0.8rem 2rem",
              background: "linear-gradient(90deg, #4285F4, #34a853)",
              color: "#fff",
              border: "none",
              borderRadius: "30px",
              cursor: isLoggingIn ? "not-allowed" : "pointer",
              fontWeight: "bold",
              fontSize: "1rem",
              boxShadow: "0px 4px 15px rgba(0,0,0,0.2)",
            }}
          >
            {isLoggingIn ? "Logging in..." : "Login with Google"}
          </button>
        </div>
      ) : (
        <>
          {/* Top bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.5rem",
              flexWrap: "wrap",
            }}
          >
            <p style={{ fontWeight: "bold", fontSize: "1.1rem" }}>Hello, {user.displayName}!</p>
            <button
              onClick={logout}
              style={{
                padding: "0.5rem 1rem",
                backgroundColor: "#EF4444",
                color: "#fff",
                border: "none",
                borderRadius: "20px",
                cursor: "pointer",
                fontWeight: "bold",
                marginTop: windowWidth < 500 ? "1rem" : "0",
              }}
            >
              Logout
            </button>
          </div>

          {/* Add Note Input */}
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              marginBottom: "2rem",
              flexWrap: "wrap",
            }}
          >
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write a note..."
              style={{
                flex: "1 1 200px",
                padding: "0.8rem",
                borderRadius: "20px",
                border: "none",
                outline: "none",
                fontSize: "1rem",
              }}
            />
            <button
              onClick={addNote}
              style={{
                padding: "0.8rem 1.5rem",
                backgroundColor: "#10B981",
                color: "#fff",
                border: "none",
                borderRadius: "20px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "1rem",
              }}
            >
              Add
            </button>
          </div>

          {/* Notes List */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${getGridColumns()}, 1fr)`,
              gap: "1rem",
            }}
          >
            {notes.map((n) => (
              <div
                key={n.id}
                style={{
                  backgroundColor: "#fff",
                  color: "#111827",
                  padding: "1rem",
                  borderRadius: "15px",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
                  minHeight: "100px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  position: "relative",
                  wordBreak: "break-word",
                  transition: "transform 0.2s",
                }}
              >
                <p style={{ margin: 0, fontSize: "1rem" }}>{n.text}</p>
                <small
                  style={{
                    marginTop: "0.5rem",
                    color: "#6B7280",
                    textAlign: "right",
                    fontSize: "0.8rem",
                  }}
                >
                  {n.createdAt?.toDate ? n.createdAt.toDate().toLocaleString() : ""}
                </small>
                <button
                  onClick={() => deleteNote(n.id)}
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    backgroundColor: "#EF4444",
                    border: "none",
                    color: "#fff",
                    padding: "0.2rem 0.6rem",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontSize: "0.8rem",
                    fontWeight: "bold",
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
