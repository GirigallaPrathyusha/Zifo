package com.zifo.todo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zifo.todo.model.Todo;

public interface TodoRepository extends JpaRepository<Todo, Long> {

    List<Todo> findByCompleted(boolean completed);
}