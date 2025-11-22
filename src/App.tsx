import React, { useState } from 'react';
import logo from './logo.svg';
import './App.css';
import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';
import { ApolloProvider, useMutation, useQuery } from "@apollo/client/react";

const client = new ApolloClient({
  link: new HttpLink({uri: 'https://graphqlzero.almansi.me/api'}),
  cache: new InMemoryCache(),
})

const CREATE_POST = gql`
  mutation CreatePost($title: String!, $body: String!) {
    createPost(input: { title: $title, body: $body }) {
      id
      title
      body
    }
  }
`;

const GET_POSTS = gql`
  query GetPosts {
    posts(options: {paginate: {limit: 5}}) {
      data {
        id
        title
        body
      }
    }
  }
`

interface Post {
  id: string;
  title: string;
  body: string;
}

interface CreatePostData {
  createPost: Post;
}

interface CreatePostVars {
  title: string;
  body: string;
}

interface PostsData {
  posts: {
    data: Post[];
  };
}

function CreatePostForm() {
  const [title, setTitle] = useState('');
  
  const [createPost, { loading, error, data }] = useMutation<CreatePostData, CreatePostVars>(CREATE_POST);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await createPost({
      variables: { 
        title: title,
        body: 'Post content'
      }
    });
    
    setTitle('');
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Create a Post</h2>
      
      <form onSubmit={handleSubmit}>
        <input 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter post title"
          style={{ padding: '10px', width: '300px' }}
        />
        <button type="submit" disabled={loading} style={{ padding: '10px', marginLeft: '10px' }}>
          {loading ? 'Creating...' : 'Create'}
        </button>
      </form>
      
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>}
      
      {data && (
        <div style={{ marginTop: '20px', padding: '10px', border: '1px solid green' }}>
          <p>✅ Created!</p>
          <p>ID: {data.createPost.id}</p>
          <p>Title: {data.createPost.title}</p>
        </div>
      )}
    </div>
  );
}

const PostsList = () => {
  const { loading, error, data } = useQuery<PostsData>(GET_POSTS);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>

  return (
    <div style={{ padding: '20px' }}>
      <h2>Posts</h2>
      {data?.posts.data.map((post) => (
        <div key={post.id} style={{ marginBottom: '20px', padding: '10px', border: '1px solid #ccc' }}>
          <h3>{post.title}</h3>
          <p>{post.body}</p>
        </div>
      ))}
    </div>
  );
};

function App() {
  return (
    <ApolloProvider client={client}>
      <PostsList />
      <CreatePostForm />
    </ApolloProvider>
  );
}

export default App;
