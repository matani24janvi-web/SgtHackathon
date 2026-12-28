package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class GroupCallRequestDTO {
    @NotEmpty
    private List<String> participantContacts;
}
