package com.seminar.chat.listener;

import com.seminar.chat.model.ChatMessage;
import com.seminar.chat.model.MessageType;
import com.seminar.chat.repository.ChatMessageRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.time.LocalDateTime;

@Component
public class WebSocketEventListener {

    private static final Logger logger = LoggerFactory.getLogger(WebSocketEventListener.class);

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatMessageRepository repository;

    public WebSocketEventListener(SimpMessagingTemplate messagingTemplate, ChatMessageRepository repository) {
        this.messagingTemplate = messagingTemplate;
        this.repository = repository;
    }

    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());
        String username = (String) headerAccessor.getSessionAttributes().get("username");

        if (username != null) {
            logger.info("User disconnected: {}", username);

            ChatMessage chatMessage = new ChatMessage();
            chatMessage.setMessageType(MessageType.LEAVE);
            chatMessage.setSenderEmail(username);
            chatMessage.setContent(username + " left the seminar chat.");
            chatMessage.setTimestamp(LocalDateTime.now());

            // Persist the leave event
            ChatMessage saved = repository.save(chatMessage);
            messagingTemplate.convertAndSend("/topic/public", saved);
        }
    }
}
