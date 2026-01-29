import React, { useState, useEffect } from 'react';
import { useFruit } from '../context/FruitContext';

const AddFruitPanel = () => {
  const { addFruit, isSubmitting, validateInput } = useFruit();
  const [fruitName, setFruitName] = useState('');
  const [message, setMessage] = useState({ text: '', type: '', show: false });
  const [isValid, setIsValid] = useState(false);

  // Validate input in real-time
  useEffect(() => {
    setIsValid(validateInput(fruitName));
  }, [fruitName, validateInput]);

  // Clear message when submitting state changes
  useEffect(() => {
    if (!isSubmitting && message.show) {
      const timer = setTimeout(() => {
        setMessage(prev => ({ ...prev, show: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isSubmitting, message.show]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isValid || isSubmitting) return;

    const trimmedName = fruitName.trim();
    const result = await addFruit(trimmedName);
    
    if (result.success) {
      setFruitName(''); // Clear input on success
      showMessage(result.message, 'success');
    } else {
      showMessage(result.message, 'error');
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type, show: true });
  };

  const handleClear = () => {
    setFruitName('');
    setMessage({ text: '', type: '', show: false });
  };

  return (
    <div className="panel add-panel">
      <div className="panel-header">
        <h2 className="panel-title">Add New Item</h2>
        <div className="panel-actions">
          <button className="btn-icon" title="Help">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
              <point x="12" y="17"/>
            </svg>
          </button>
        </div>
      </div>
      <div className="panel-body">
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="fruitInput" className="form-label">Item Name</label>
            <div className="input-wrapper">
              <input 
                type="text" 
                id="fruitInput" 
                className="form-input"
                placeholder="Enter fruit name..."
                value={fruitName}
                onChange={(e) => setFruitName(e.target.value)}
                disabled={isSubmitting}
                required
              />
              <div className="input-border"></div>
            </div>
          </div>
          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={!isValid || isSubmitting}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              {isSubmitting ? 'Adding...' : 'Add Item'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={handleClear}
              disabled={isSubmitting}
            >
              Clear
            </button>
          </div>
        </form>
        {message.show && (
          <div className={`alert ${message.type} show`}>
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddFruitPanel;