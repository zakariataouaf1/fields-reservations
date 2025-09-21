import React, { useState, useEffect, useRef } from "react";
import { Send, MoreVertical, ArrowLeft, Wifi } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import chatApi from "../../services/chat-system/chatApi";
import io from "socket.io-client";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";

// Initialize socket outside component to prevent multiple instances
const socket = io("http://localhost:3001", {
  autoConnect: false,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});

export default function Chat() {
  const { user } = useAuth();
  const { recipientId } = useParams();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [showConversationList, setShowConversationList] = useState(true);
  const [error, setError] = useState(null);
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const hasFetchedRef = useRef(false);
  const socketConnectedRef = useRef(false);
  const prevConversationIdRef = useRef(null);
  const retryCountRef = useRef(0);
  const prevRecipientIdRef = useRef(null);
  const joinSentRef = useRef(false);
  const messageIdsRef = useRef(new Set()); // Track message IDs to avoid duplicates
  const messagesEndRef = useRef(null); // Ref for auto-scrolling to latest message

  // Check user authentication
  useEffect(() => {
    if (!user) {
      toast.error("Please log in to access chat");
      navigate("/login");
    }
  }, [user, navigate]);

  // Socket connection and error handling
  useEffect(() => {
    if (!user) return;

    if (!socketConnectedRef.current) {
      socket.connect();
      socketConnectedRef.current = true;

      socket.on("connect", () => {
        joinSentRef.current = false;
        if (currentConversation && user) {
          joinConversation(currentConversation.id, user.id);
        }
      });

      socket.on("connect_error", (error) => {
        console.error("Socket.IO connection error:", error.message);
        toast.error("Failed to connect to chat server");
        socketConnectedRef.current = false;
      });

      socket.on("disconnect", (reason) => {
        console.error("Socket.IO disconnected, reason:", reason);
        socketConnectedRef.current = false;
        joinSentRef.current = false;
      });
    }

    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.off("disconnect");
    };
  }, [user?.id, currentConversation?.id]);

  // Handle tab close or page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (socketConnectedRef.current && currentConversation && user) {
        socket.emit("disconnect_conversation", {
          conversationId: currentConversation.id,
          userId: user.id,
        });
        socket.disconnect();
        socketConnectedRef.current = false;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [currentConversation?.id, user?.id]);

  // Periodic status check
  useEffect(() => {
    if (!currentConversation) return;
    const interval = setInterval(() => {
      getConversations();
    }, 300000); // Every 5 minutes
    return () => clearInterval(interval);
  }, [currentConversation?.id]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Join conversation with guard
  const joinConversation = (conversationId, userId) => {
    if (joinSentRef.current) {
      return;
    }
    socket.emit("join_conversation", { conversationId, userId });
    joinSentRef.current = true;
  };

  // Fetch conversations
  const getConversations = async () => {
    if (retryCountRef.current >= 3) {
      console.error("Max retries reached for getConversations");
      setError("Failed to load conversations after multiple attempts");
      toast.error("Failed to load conversations");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await chatApi.getConversations();
      if (response.data.success) {
        retryCountRef.current = 0;
        const conversations = response.data.conversations;
        setConversations(conversations);
        if (recipientId && !isNaN(parseInt(recipientId))) {
          const existingConversation = conversations.find((conv) =>
            conv.participants?.some((p) => p.id === parseInt(recipientId))
          );
          if (existingConversation) {
            setCurrentConversation(existingConversation);
            setShowConversationList(false);
            setMessages([]); // Reset messages
            setMessagesLoaded(false); // Allow re-fetch
            messageIdsRef.current.clear(); // Clear message IDs
            if (
              user &&
              !joinSentRef.current &&
              existingConversation.id !== prevConversationIdRef.current
            ) {
              joinConversation(existingConversation.id, user.id);
              loadMessages(existingConversation.id); // Load messages immediately
            }
          } else {
            await startConversation(recipientId);
          }
        } else if (conversations.length > 0 && !currentConversation) {
          setCurrentConversation(conversations[0]);
          setMessages([]); // Reset messages
          setMessagesLoaded(false); // Allow re-fetch
          messageIdsRef.current.clear(); // Clear message IDs
          if (
            user &&
            !joinSentRef.current &&
            conversations[0].id !== prevConversationIdRef.current
          ) {
            joinConversation(conversations[0].id, user.id);
            loadMessages(conversations[0].id); // Load messages immediately
          }
        } else if (recipientId && isNaN(parseInt(recipientId))) {
          console.error("Invalid recipientId:", recipientId);
          toast.error("Invalid recipient ID");
          navigate("/chat");
        }
      } else {
        console.error("getConversations failed:", response.data.message);
        setError(response.data.message || "Failed to load conversations");
        toast.error(response.data.message || "Failed to load conversations");
        retryCountRef.current += 1;
        setTimeout(getConversations, 2000);
      }
    } catch (error) {
      console.error(
        "Error fetching conversations:",
        error.response?.data || error.message
      );
      setError(error.response?.data?.message || "Failed to load conversations");
      toast.error(
        error.response?.data?.message || "Failed to load conversations"
      );
      retryCountRef.current += 1;
      setTimeout(getConversations, 2000);
    } finally {
      setIsLoading(false);
    }
  };

  // Start a new conversation
  const startConversation = async (recipientId) => {
    if (!recipientId || isNaN(parseInt(recipientId))) {
      console.error(
        "Cannot start conversation: Invalid recipientId",
        recipientId
      );
      toast.error("Invalid recipient ID");
      navigate("/chat");
      return;
    }
    setIsLoading(true);
    try {
      const response = await chatApi.startConversation(recipientId);
      if (response.data.success) {
        const conversation = response.data.conversation;
        setConversations((prev) => {
          const exists = prev.some((conv) => conv.id === conversation.id);
          if (!exists) {
            return [...prev, conversation];
          }
          return prev;
        });
        setCurrentConversation(conversation);
        setShowConversationList(false);
        setMessages([]); // Reset messages
        setMessagesLoaded(false); // Allow re-fetch
        messageIdsRef.current.clear(); // Clear message IDs
        if (
          user &&
          !joinSentRef.current &&
          conversation.id !== prevConversationIdRef.current
        ) {
          joinConversation(conversation.id, user.id);
          loadMessages(conversation.id); // Load messages immediately
        }
      } else {
        console.error("startConversation failed:", response.data.message);
        setError(response.data.message || "Failed to start conversation");
        toast.error(response.data.message || "Failed to start conversation");
      }
    } catch (error) {
      console.error(
        "Error starting conversation:",
        error.response?.data || error.message
      );
      setError(error.response?.data?.message || "Failed to start conversation");
      toast.error(
        error.response?.data?.message || "Failed to start conversation"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch messages for the current conversation
  const loadMessages = async (conversationId) => {
    if (!conversationId) {
      console.error("loadMessages skipped, no conversationId");
      return;
    }
    setIsLoading(true);
    try {
      const response = await chatApi.getMessages(conversationId);
      if (response.data.success) {
        const newMessages = response.data.messages || [];
        newMessages.forEach((msg) => messageIdsRef.current.add(msg.id));
        setMessages(newMessages);
        setMessagesLoaded(true);
      } else {
        console.error("getMessages failed:", response.data.message);
        toast.error(response.data.message || "Failed to load messages");
        setMessages([]); // Clear messages on error
      }
    } catch (error) {
      console.error(
        "Error loading messages:",
        error.response?.data || error.message
      );
      toast.error(error.response?.data?.message || "Failed to load messages");
      setMessages([]); // Clear messages on error
    } finally {
      setIsLoading(false);
    }
  };

  // Send a message
  const sendMessage = async () => {
    if (!newMessage.trim() || !currentConversation || !user) {
      return;
    }

    const senderName =
      user.first_name && user.last_name
        ? `${user.first_name} ${user.last_name}`
        : user.username || currentConversation.name || "Unknown";

    try {
      const response = await chatApi.sendMessage(
        currentConversation.id,
        newMessage
      );
      if (response.data.success) {
        const messageData = response.data.message;
        socket.emit("send_conversation_message", {
          conversationId: currentConversation.id,
          userId: user.id,
          message: messageData,
        });
        if (!messageIdsRef.current.has(messageData.id)) {
          messageIdsRef.current.add(messageData.id);
          setMessages((prev) => [...prev, messageData]);
        }
        setNewMessage("");
      } else {
        console.error("chatApi.sendMessage failed:", response.data.message);
        toast.error(response.data.message || "Failed to send message");
      }
    } catch (error) {
      console.error(
        "Error sending message:",
        error.response?.data || error.message
      );
      toast.error(error.response?.data?.message || "Failed to send message");
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  // Switch to a conversation
  const switchConversation = (conversation) => {
    if (currentConversation && user && socketConnectedRef.current) {
      socket.emit("disconnect_conversation", {
        conversationId: currentConversation.id,
        userId: user.id,
      });
      joinSentRef.current = false;
    }
    setCurrentConversation(conversation);
    setMessages([]); // Reset messages
    setMessagesLoaded(false); // Allow re-fetch
    messageIdsRef.current.clear(); // Clear message IDs
    setShowConversationList(false);
    if (
      user &&
      !joinSentRef.current &&
      conversation.id !== prevConversationIdRef.current
    ) {
      joinConversation(conversation.id, user.id);
      loadMessages(conversation.id); // Load messages immediately
    }
    prevConversationIdRef.current = conversation.id;
  };

  // Go back to conversation list on mobile
  const goBackToConversationList = () => {
    if (currentConversation && user && socketConnectedRef.current) {
      socket.emit("disconnect_conversation", {
        conversationId: currentConversation.id,
        userId: user.id,
      });
      joinSentRef.current = false;
    }
    setCurrentConversation(null);
    setMessages([]); // Reset messages
    setMessagesLoaded(false); // Allow re-fetch
    messageIdsRef.current.clear(); // Clear message IDs
    setShowConversationList(true);
  };

  // Socket.IO setup and listeners
  useEffect(() => {
    if (!user || !currentConversation || !socketConnectedRef.current) {
      return;
    }

    const handleNewConversationMessage = (data) => {
      if (!data.conversationId || !data.message || !data.message.id) {
        console.error(
          "Invalid new_conversation_message data:",
          JSON.stringify(data)
        );
        return;
      }
      if (data.conversationId === currentConversation.id) {
        if (!messageIdsRef.current.has(data.message.id)) {
          messageIdsRef.current.add(data.message.id);
          setMessages((prev) => [...prev, data.message]);
        }
      } else {
        getConversations();
      }
    };

    socket.on("new_conversation_message", handleNewConversationMessage);
    socket.on("send_conversation_message_error", (data) => {
      console.error("send_conversation_message_error:", JSON.stringify(data));
      toast.error(data.message || "Failed to send message");
    });
    socket.on("join_conversation_error", (data) => {
      console.error("join_conversation_error:", JSON.stringify(data));
      toast.error(data.message || "Failed to join conversation");
    });
    socket.on("leave_conversation_error", (data) => {
      console.error("leave_conversation_error:", JSON.stringify(data));
      toast.error(data.message || "Failed to leave conversation");
    });
    socket.on("disconnect_conversation_error", (data) => {
      console.error("disconnect_conversation_error:", JSON.stringify(data));
      toast.error(data.message || "Failed to disconnect from conversation");
    });
    socket.on("user_status_update", (data) => {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === data.conversationId
            ? { ...conv, status: data.status }
            : conv
        )
      );
      if (
        currentConversation?.id === data.conversationId &&
        data.userId !== user.id
      ) {
        setCurrentConversation((prev) =>
          prev ? { ...prev, status: data.status } : prev
        );
      }
    });

    return () => {
      socket.off("new_conversation_message", handleNewConversationMessage);
      socket.off("send_conversation_message_error");
      socket.off("join_conversation_error");
      socket.off("leave_conversation_error");
      socket.off("disconnect_conversation_error");
      socket.off("user_status_update");
    };
  }, [user?.id, currentConversation?.id]);

  useEffect(() => {
    if (user && !hasFetchedRef.current) {
      getConversations();
      hasFetchedRef.current = true;
    }
  }, [user?.id, recipientId]);

  useEffect(() => {
    if (recipientId !== prevRecipientIdRef.current) {
      hasFetchedRef.current = false;
      prevRecipientIdRef.current = recipientId;
      joinSentRef.current = false;
    }
  }, [recipientId]);

  // Mobile: Show only conversation list when showConversationList is true
  if (showConversationList && window.innerWidth < 768) {
    return (
      <div className="flex h-screen bg-white">
        <div className="w-full flex flex-col">
          <div
            className="px-4 py-4 border-b border-gray-200"
            style={{ backgroundColor: "#009966" }}
          >
            <h2 className="text-white text-xl font-semibold">Chats</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <p className="text-gray-500 text-center py-4">Loading...</p>
            ) : error ? (
              <p className="text-red-500 text-center py-4">{error}</p>
            ) : conversations.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No conversations found
              </p>
            ) : (
              conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  onClick={() => switchConversation(conversation)}
                  className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                >
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold mr-3"
                    style={{ backgroundColor: "#009966" }}
                  >
                    {conversation.avatar ||
                      conversation.name?.charAt(0) ||
                      "NA"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">
                      {conversation.name}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      {conversation.last_message?.text || "No messages"}
                    </p>
                  </div>
                  <div className="text-xs text-gray-400 ml-2">
                    {conversation.last_message?.time
                      ? new Date(
                          conversation.last_message.time
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="hidden md:flex w-80 h-full bg-white border-r border-gray-200 flex-col">
        <div
          className="px-4 py-4 border-b border-gray-200"
          style={{ backgroundColor: "#009966" }}
        >
          <h2 className="text-white text-xl font-semibold">Chats</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <p className="text-gray-500 text-center py-4">Loading...</p>
          ) : error ? (
            <p className="text-red-500 text-center py-4">{error}</p>
          ) : conversations.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              No conversations found
            </p>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => switchConversation(conversation)}
                className={`
                  flex items-center px-4 py-3 border-b border-gray-100 cursor-pointer transition-colors duration-200
                  ${
                    currentConversation?.id === conversation.id
                      ? "bg-gray-100"
                      : "hover:bg-gray-50"
                  }
                `}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold mr-3"
                  style={{ backgroundColor: "#009966" }}
                >
                  {conversation.avatar || conversation.name?.charAt(0) || "NA"}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">
                    {conversation.name}
                  </h3>
                  <p className="text-sm text-gray-500 truncate">
                    {conversation.last_message?.text || "No messages"}
                  </p>
                </div>
                <div className="text-xs text-gray-400 ml-2">
                  {conversation.last_message?.time
                    ? new Date(
                        conversation.last_message.time
                      ).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : ""}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <div
          className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200"
          style={{ backgroundColor: "#009966" }}
        >
          <div className="flex items-center space-x-3">
            <button
              onClick={goBackToConversationList}
              className="md:hidden text-white"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-white font-semibold">
                {currentConversation?.avatar ||
                  currentConversation?.name?.charAt(0) ||
                  "NA"}
              </span>
            </div>
            <div>
              <h3 className="text-white font-medium">
                {currentConversation?.name || "No conversation selected"}
              </h3>
              <div className="flex items-center space-x-1">
                <p className="text-white/80 text-sm">
                  {currentConversation?.status || ""}
                </p>
                {currentConversation?.status && (
                  <Wifi
                    className={`w-4 h-4 ${
                      currentConversation.status === "Online"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  />
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center">
            <MoreVertical className="w-6 h-6 text-white cursor-pointer" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <p className="text-gray-500 text-center py-4">
              Loading messages...
            </p>
          ) : messages.length === 0 && messagesLoaded ? (
            <p className="text-gray-500 text-center py-4">No messages yet</p>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.sender_id === user?.id
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.sender_id === user?.id
                      ? "text-white rounded-br-sm"
                      : "bg-white text-gray-800 rounded-bl-sm border border-gray-100"
                  }`}
                  style={
                    message.sender_id === user?.id
                      ? { backgroundColor: "#009966" }
                      : {}
                  }
                >
                  <p className="text-sm">{message.message}</p>
                  <p
                    className={`text-xs mt-1 ${
                      message.sender_id === user?.id
                        ? "text-white/70"
                        : "text-gray-500"
                    }`}
                  >
                    {new Date(message.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="px-4 py-3 bg-white border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-gray-400 text-sm"
              />
            </div>
            <button
              onClick={sendMessage}
              className="p-2 rounded-full text-white transition-colors duration-200"
              style={{ backgroundColor: "#009966" }}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
