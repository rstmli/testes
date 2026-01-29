import { useMemo } from 'react';

export const useFruitData = (fruitName) => {
  return useMemo(() => {
    const fruitDatabase = {
      'alma': { 
        emoji: '🍎', 
        gradient: 'linear-gradient(135deg, #ff6b6b, #ee5a24)',
        category: 'Tree Fruit',
        status: 'fresh',
        statusText: 'Fresh',
        popularity: 95
      },
      'banan': { 
        emoji: '🍌', 
        gradient: 'linear-gradient(135deg, #feca57, #ff9ff3)',
        category: 'Tropical',
        status: 'fresh',
        statusText: 'Fresh',
        popularity: 88
      },
      'portağal': { 
        emoji: '🍊', 
        gradient: 'linear-gradient(135deg, #ff9500, #ff6348)',
        category: 'Citrus',
        status: 'fresh',
        statusText: 'Fresh',
        popularity: 92
      },
      'üzüm': { 
        emoji: '🍇', 
        gradient: 'linear-gradient(135deg, #a55eea, #8b5cf6)',
        category: 'Berry',
        status: 'premium',
        statusText: 'Premium',
        popularity: 78
      },
      'armud': { 
        emoji: '🍐', 
        gradient: 'linear-gradient(135deg, #26de81, #20bf6b)',
        category: 'Tree Fruit',
        status: 'fresh',
        statusText: 'Fresh',
        popularity: 73
      },
      'şaftalı': { 
        emoji: '🍑', 
        gradient: 'linear-gradient(135deg, #fd79a8, #e84393)',
        category: 'Stone Fruit',
        status: 'seasonal',
        statusText: 'Seasonal',
        popularity: 85
      },
      'gilas': { 
        emoji: '🍒', 
        gradient: 'linear-gradient(135deg, #e17055, #d63031)',
        category: 'Stone Fruit',
        status: 'premium',
        statusText: 'Premium',
        popularity: 90
      },
      'çiyələk': { 
        emoji: '🍓', 
        gradient: 'linear-gradient(135deg, #fd79a8, #fdcb6e)',
        category: 'Berry',
        status: 'fresh',
        statusText: 'Fresh',
        popularity: 96
      },
      'kivi': { 
        emoji: '🥝', 
        gradient: 'linear-gradient(135deg, #00b894, #00cec9)',
        category: 'Exotic',
        status: 'fresh',
        statusText: 'Fresh',
        popularity: 67
      },
      'ananas': { 
        emoji: '🍍', 
        gradient: 'linear-gradient(135deg, #fdcb6e, #e17055)',
        category: 'Tropical',
        status: 'exotic',
        statusText: 'Exotic',
        popularity: 82
      },
      'mango': { 
        emoji: '🥭', 
        gradient: 'linear-gradient(135deg, #ffeaa7, #fab1a0)',
        category: 'Tropical',
        status: 'exotic',
        statusText: 'Exotic',
        popularity: 89
      },
      'avokado': { 
        emoji: '🥑', 
        gradient: 'linear-gradient(135deg, #00b894, #55a3ff)',
        category: 'Exotic',
        status: 'premium',
        statusText: 'Premium',
        popularity: 75
      }
    };
    
    const normalizedName = fruitName.toLowerCase().trim();
    const fruitData = fruitDatabase[normalizedName];
    
    if (fruitData) {
      return fruitData;
    }
    
    // Default data for unknown fruits
    const defaultEmojis = ['🍎', '🍊', '🍌', '🍇', '🍓', '🥝', '🍑', '🍒'];
    const defaultGradients = [
      'linear-gradient(135deg, #667eea, #764ba2)',
      'linear-gradient(135deg, #f093fb, #f5576c)',
      'linear-gradient(135deg, #4facfe, #00f2fe)',
      'linear-gradient(135deg, #43e97b, #38f9d7)',
      'linear-gradient(135deg, #fa709a, #fee140)',
      'linear-gradient(135deg, #a8edea, #fed6e3)',
      'linear-gradient(135deg, #ff9a9e, #fecfef)',
      'linear-gradient(135deg, #ffecd2, #fcb69f)'
    ];
    
    // Simple hash function for consistent randomness
    const hashCode = (str) => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
      }
      return hash;
    };
    
    const randomIndex = Math.abs(hashCode(normalizedName)) % defaultEmojis.length;
    
    return {
      emoji: defaultEmojis[randomIndex],
      gradient: defaultGradients[randomIndex],
      category: 'General',
      status: 'fresh',
      statusText: 'Fresh',
      popularity: Math.floor(Math.random() * 30) + 60 // 60-90%
    };
  }, [fruitName]);
};