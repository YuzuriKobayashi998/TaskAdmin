package com.example.admin.dto.task;

import java.time.LocalDate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskUpdateRequest {
		@Size(max = 100, message = "タイトルは100文字以内で入力してください")
		private String title;
		
		//開始日や期限を過ぎたタスクも編集できるように、過去の日付を許す
		@JsonFormat(pattern = "yyyy-MM-dd")
		private LocalDate startDate;
		
		@JsonFormat(pattern = "yyyy-MM-dd")
		private LocalDate endDate;
		
		@Min(value = 1, message = "優先度は1～3で入力してください")
		@Max(value = 3, message = "優先度は1～3で入力してください")
		private Integer priority;
		
		private Boolean isFinished;
		
		private Long taskCategoryId;
	}
