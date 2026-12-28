package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class SupportPost {
    private Integer postId;
    private Integer caregiverId;
    private String message;
    private LocalDateTime createdAt;
}
