package com.seminar.chat.controller;

import com.seminar.chat.model.ChatMessage;
import com.seminar.chat.model.MessageType;
import com.seminar.chat.repository.ChatMessageRepository;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@RestController
public class ChatController {

    private final ChatMessageRepository repository;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(ChatMessageRepository repository, SimpMessagingTemplate messagingTemplate) {
        this.repository = repository;
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * Handles incoming CHAT messages via WebSocket.
     * Saves to DB first, then broadcasts to /topic/public.
     */
    @MessageMapping("/chat.sendMessage")
    public void sendMessage(@Payload ChatMessage chatMessage) {
        chatMessage.setTimestamp(LocalDateTime.now());
        chatMessage.setMessageType(MessageType.CHAT);

        // Save to DB first, then broadcast
        ChatMessage saved = repository.save(chatMessage);
        messagingTemplate.convertAndSend("/topic/public", saved);
    }

    /**
     * Handles user JOIN events via WebSocket.
     * Saves to DB, stores username in WebSocket session, then broadcasts.
     */
    @MessageMapping("/chat.addUser")
    public void addUser(@Payload ChatMessage chatMessage, SimpMessageHeaderAccessor headerAccessor) {
        chatMessage.setTimestamp(LocalDateTime.now());
        chatMessage.setMessageType(MessageType.JOIN);
        chatMessage.setContent(chatMessage.getSenderEmail() + " joined the seminar chat!");

        // Save to DB
        ChatMessage saved = repository.save(chatMessage);

        // Store username in WebSocket session for disconnect handling
        headerAccessor.getSessionAttributes().put("username", chatMessage.getSenderEmail());

        messagingTemplate.convertAndSend("/topic/public", saved);
    }

    /**
     * REST endpoint: Returns the last 50 messages from the database (oldest first).
     */
    @GetMapping("/api/chat/history")
    public List<ChatMessage> getChatHistory() {
        List<ChatMessage> messages = new ArrayList<>(repository.findTop50ByOrderByTimestampDesc());
        Collections.reverse(messages); // Return in chronological order (oldest first)
        return messages;
    }
}
