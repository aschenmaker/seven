---
title: "Concurrency Patterns in Go"
date: 2026-03-09
draft: false
weight: 1
categories: ["Go tutorial"]
tags: ["go", "concurrency", "goroutine"]
description: "A closer look at concurrency in Go, including goroutines, channels, and select."
---

Here are two common building blocks for concurrent programs in Go.

## Goroutines

Goroutines are the foundation of concurrency in Go.

```go
go func() {
    fmt.Println("Hello from goroutine")
}()
```

## Channels

Channels let goroutines communicate with each other.

```go
ch := make(chan int)
go func() { ch <- 42 }()
value := <-ch
```
