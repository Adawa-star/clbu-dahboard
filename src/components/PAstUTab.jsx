import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // Import the editor styles
import '../ForumStyles.css';
import Panel from './Panel';

export default function PAstUTab({ isModerator }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchArticles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) setArticles(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handlePublish = async () => {
    if (newTitle.trim() === "" || newContent.trim() === "") return;
    
    const { error } = await supabase
      .from('articles')
      // We now save HTML content instead of plain text
      .insert([{ title: newTitle, description: newContent }]);

    if (error) {
      alert("Error publishing: " + error.message);
    } else {
      setNewTitle("");
      setNewContent("");
      setShowEditor(false);
      fetchArticles();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this article?")) return;
    await supabase.from('articles').delete().eq('id', id);
    fetchArticles();
  };

  return (
  <Panel title="PAstU Monthly Articles">
    
    {/* 1. GUEST PROMPT (Not Logged In) */}
    {!isModerator && (
      <div className="guest-prompt">
        Want to write articles of your own? <br/>
        <span className="guest-prompt-link">Log in via the footer</span> to become a moderator.
      </div>
    )}

    {/* 2. MODERATOR VIEW (Logged In) */}
    {isModerator && (
      <div style={{ marginBottom: '20px' }}>
        {!showEditor ? (
          // The Big Green Button
          <button 
            className="create-post-btn" 
            onClick={() => setShowEditor(true)}
          >
            + Create New Article
          </button>
        ) : (
          // The Editor (Shows when button is clicked)
          <div className="forum-editor-container">
            <div className="forum-editor-header">
              <span className="editor-avatar">M</span>
              <h3>Write a New Article...</h3>
            </div>
            
            <input 
              type="text" 
              className="forum-title-input"
              placeholder="Article Title (e.g., Nov 2026: Jupiter Opposition)" 
              value={newTitle} 
              onChange={e => setNewTitle(e.target.value)}
            />
            
            <div className="quill-wrapper">
              <ReactQuill 
                theme="snow" 
                value={newContent} 
                onChange={setNewContent} 
                placeholder="Write your article content here..."
              />
            </div>
            
            <div className="forum-editor-footer">
              <button className="forum-cancel-btn" onClick={() => setShowEditor(false)}>
                Cancel
              </button>
              <button className="forum-submit-btn" onClick={handlePublish}>
                Publish Article
              </button>
            </div>
          </div>
        )}
      </div>
    )}

    {/* SEARCH BAR */}
<div style={{ marginBottom: '20px' }}>
  <input 
    type="text"
    placeholder="Search articles by title..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    className="search-input"
  />
</div>

    {/* 3. FORUM THREAD LIST (Always Visible) */}
    {loading ? (
      <p>Loading articles...</p>
    ) : articles.length === 0 ? (
      <p>No articles yet. Check back soon!</p>
    ) : (
   
      <div className="forum-thread-list">
  {articles
    .filter((article) => 
      article.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .map((article) => (
          <div className="forum-post" key={article.id}>
            
            <div className="forum-post-sidebar">
              <div className="forum-avatar">M</div>
              <strong>Moderator</strong>
              <span className="forum-rank">Admin</span>
              <span className="forum-post-count">Posts: 1</span>
            </div>

            <div className="forum-post-content">
              <div className="forum-post-header">
                <h3>{article.title}</h3>
                <span className="forum-date">
                  {new Date(article.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              
              <div 
                className="forum-post-body" 
                dangerouslySetInnerHTML={{ __html: article.description }} 
              />
              
              <div className="forum-post-footer">
                {isModerator && (
                  <button className="forum-delete-btn" onClick={() => handleDelete(article.id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>

          </div>
        ))}
      </div>
    )}
  </Panel>
);
}