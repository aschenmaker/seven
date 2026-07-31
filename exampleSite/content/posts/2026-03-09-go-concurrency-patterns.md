---
title: "Go 并发模式详解"
date: 2026-03-09
draft: false
weight: 1
categories: ["Go tutorial"]
tags: ["go", "concurrency", "goroutine"]
description: "深入理解 Go 语言中的并发模式，包括 goroutine、channel 和 select 的使用。"
---

本文介绍 Go 语言中常见的并发模式。

## Goroutine

Goroutine 是 Go 并发的基础。

```go
go func() {
    fmt.Println("Hello from goroutine")
}()
```

## Channel

Channel 用于 goroutine 之间的通信。

```go
ch := make(chan int)
go func() { ch <- 42 }()
value := <-ch
```
