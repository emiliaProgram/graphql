# Foundation: Understanding GraphQL

Let me start by teaching you what GraphQL is and why it was created.

## What is GraphQL?

GraphQL is a **query language for APIs** and a **runtime for executing those queries**. Think of it as a more flexible way for your frontend (React app) to ask for data from your backend.

It was created by Facebook in 2012 and open-sourced in 2015 to solve real problems they faced with traditional REST APIs.

## Why Does GraphQL Exist? (GraphQL vs REST)

Let's understand this with a real example. Imagine you're building a blog and need to display:
- A user's name and avatar
- Their latest 5 posts
- The number of comments on each post

### The REST Approach:

```
GET /users/123
GET /users/123/posts
GET /posts/456/comments
GET /posts/457/comments
... (3 more times for each post)
```

**Problems:**
1. **Multiple requests** - You make 7+ network requests just to show one screen
2. **Over-fetching** - `/users/123` returns email, address, settings... but you only need name and avatar
3. **Under-fetching** - `/posts` doesn't include comment counts, so you need more requests
4. **Frontend depends on backend** - If you need one more field, backend must create a new endpoint

### The GraphQL Approach:

```graphql
query {
  user(id: "123") {
    name
    avatar
    posts(limit: 5) {
      title
      commentCount
    }
  }
}
```

**ONE request** that asks for exactly what you need, nothing more, nothing less.

## Core GraphQL Concepts

### 1. **Queries** (Reading Data)

Queries are how you *fetch* data. Think of them like GET requests in REST.

```graphql
query {
  user(id: "123") {
    name
    email
  }
}
```

This returns:
```json
{
  "data": {
    "user": {
      "name": "Alice",
      "email": "alice@example.com"
    }
  }
}
```

You ask for specific fields, and GraphQL returns *only* those fields.

### 2. **Mutations** (Modifying Data)

Mutations are for creating, updating, or deleting data. Think POST, PUT, DELETE in REST.

```graphql
mutation {
  createPost(title: "My First Post", content: "Hello!") {
    id
    title
    createdAt
  }
}
```

After creating the post, you can immediately ask for fields you want back (like the generated `id`).

### 3. **Subscriptions** (Real-time Data)

Subscriptions let you receive real-time updates when data changes (like WebSockets).

```graphql
subscription {
  newComment(postId: "456") {
    author
    text
    createdAt
  }
}
```

Your app gets notified every time a new comment is posted.

## The GraphQL Schema and Type System

This is **crucial** to understand. The schema is like a contract between frontend and backend.

### What is a Schema?

A schema defines:
- What data is available
- What types that data has
- What operations you can perform

Example schema:

```graphql
type User {
  id: ID!
  name: String!
  email: String!
  posts: [Post!]!
}

type Post {
  id: ID!
  title: String!
  content: String!
  author: User!
  comments: [Comment!]!
}

type Query {
  user(id: ID!): User
  posts: [Post!]!
}

type Mutation {
  createPost(title: String!, content: String!): Post!
}
```

**Key points:**
- `!` means "required" (cannot be null)
- `[Post!]!` means "a required array of required Posts"
- `ID` is a special type for unique identifiers
- `Query` type lists all possible queries
- `Mutation` type lists all possible mutations

### Why Types Matter

With this schema, you **know**:
- `user.name` will always be a string (never null)
- `user.posts` will always be an array
- You can't ask for `user.randomField` - it doesn't exist in the schema

This is where **TypeScript shines** - these GraphQL types can be automatically converted to TypeScript types!

## How GraphQL Fits Into React Architecture

Here's the typical flow:

```
[React Component] 
    ↓ (sends GraphQL query)
[GraphQL Client (Apollo/urql)]
    ↓ (HTTP request)
[GraphQL Server]
    ↓ (fetches from databases, APIs, etc.)
[Data Sources]
    ↓ (returns data)
[GraphQL Server]
    ↓ (sends response)
[GraphQL Client]
    ↓ (caches & provides data)
[React Component] (re-renders with data)
```

**In your React app:**
- You write queries in your components
- A GraphQL client (like Apollo) handles the network requests
- The client manages caching, loading states, errors
- Your component receives typed data and renders

**Example in React:**
```typescript
function UserProfile({ userId }: { userId: string }) {
  const { data, loading, error } = useQuery(GET_USER, {
    variables: { id: userId }
  });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h1>{data.user.name}</h1>
      <img src={data.user.avatar} />
    </div>
  );
}
```

---

## Key Takeaways

1. **GraphQL is a query language** - You describe exactly what data you need
2. **One request, exact data** - No over/under-fetching, fewer network calls
3. **Three operations** - Query (read), Mutation (write), Subscription (real-time)
4. **Strongly typed schema** - Contract between frontend/backend, enables TypeScript integration
5. **Client handles complexity** - Apollo/urql manage caching, loading, errors for you

