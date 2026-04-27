export class ProfileAnalyzer {
  
  static calculateProfileScore(user) {
    let score = 0;
    const maxScore = 100;
    const breakdown = {};

    // Basic Information (20 points)
    if (user.firstName && user.lastName) {
      score += 5;
      breakdown.basicInfo = 5;
    }
    if (user.email) score += 5;
    if (user.profilePicture && user.profilePicture !== 'default') {
      score += 10;
      breakdown.profilePicture = 10;
    } else {
      breakdown.missingProfilePicture = true;
    }

    // Profile Content (30 points)
    if (user.headline && user.headline.length > 10) {
      score += 10;
      breakdown.headline = 10;
    } else {
      breakdown.missingHeadline = true;
    }
    
    if (user.bio && user.bio.length > 50) {
      score += 10;
      breakdown.bio = 10;
    } else {
      breakdown.missingBio = true;
    }
    
    if (user.location) {
      score += 5;
      breakdown.location = 5;
    }
    
    if (user.skills && user.skills.length >= 3) {
      score += 5;
      breakdown.skills = 5;
    } else {
      breakdown.missingSkills = true;
    }

    // Professional Experience (25 points)
    if (user.experience && user.experience.length > 0) {
      score += 15;
      breakdown.experience = 15;
      
      // Bonus for detailed experience
      const hasDetailedExp = user.experience.some(exp => 
        exp.description && exp.description.length > 50
      );
      if (hasDetailedExp) {
        score += 5;
        breakdown.detailedExperience = 5;
      }
    } else {
      breakdown.missingExperience = true;
    }
    
    if (user.education && user.education.length > 0) {
      score += 5;
      breakdown.education = 5;
    } else {
      breakdown.missingEducation = true;
    }

    // Network Activity (15 points)
    const connectionCount = user.connections?.length || 0;
    if (connectionCount > 0) {
      score += Math.min(5, connectionCount);
      breakdown.connections = Math.min(5, connectionCount);
    }
    
    // Bonus for active connections (10+)
    if (connectionCount >= 10) {
      score += 5;
      breakdown.activeNetworking = 5;
    }
    
    // Activity score (posts, engagement)
    if (user.lastActive) {
      const daysSinceActive = (Date.now() - new Date(user.lastActive)) / (1000 * 60 * 60 * 24);
      if (daysSinceActive < 7) {
        score += 5;
        breakdown.recentActivity = 5;
      }
    }

    // Calculate level
    let level = 'Novice';
    if (score >= 80) level = 'All-Star';
    else if (score >= 60) level = 'Expert';
    else if (score >= 40) level = 'Intermediate';

    return {
      score: Math.min(score, maxScore),
      maxScore,
      level,
      breakdown,
      percentage: Math.round((score / maxScore) * 100)
    };
  }

  static generateActionPlan(user, scoreBreakdown) {
    const actions = [];
    let priority = 1;

    // High priority actions
    if (scoreBreakdown.missingProfilePicture) {
      actions.push({
        id: `action-${priority++}`,
        priority: 'high',
        category: 'profile',
        title: 'Add a Professional Profile Picture',
        description: 'Profiles with photos receive 14x more profile views',
        impact: '+10 points',
        actionText: 'Upload Photo',
        completed: false
      });
    }

    if (scoreBreakdown.missingHeadline) {
      actions.push({
        id: `action-${priority++}`,
        priority: 'high',
        category: 'profile',
        title: 'Write a Compelling Headline',
        description: 'Your headline is the first thing recruiters see. Make it count!',
        impact: '+10 points',
        example: 'Software Engineer | Full-Stack Developer | React & Node.js Expert',
        actionText: 'Add Headline',
        completed: false
      });
    }

    if (scoreBreakdown.missingExperience) {
      actions.push({
        id: `action-${priority++}`,
        priority: 'high',
        category: 'experience',
        title: 'Add Your Work Experience',
        description: 'Showcase your professional journey and accomplishments',
        impact: '+15 points',
        actionText: 'Add Experience',
        completed: false
      });
    }

    // Medium priority actions
    if (scoreBreakdown.missingBio) {
      actions.push({
        id: `action-${priority++}`,
        priority: 'medium',
        category: 'profile',
        title: 'Write Your Professional Summary',
        description: 'Tell your story in 2-3 sentences. What drives you professionally?',
        impact: '+10 points',
        actionText: 'Write Summary',
        completed: false
      });
    }

    if (scoreBreakdown.missingSkills) {
      actions.push({
        id: `action-${priority++}`,
        priority: 'medium',
        category: 'skills',
        title: 'Add At Least 3 Key Skills',
        description: 'Skills help recruiters find you. Add your strongest technical and soft skills',
        impact: '+5 points',
        actionText: 'Add Skills',
        completed: false
      });
    }

    if (scoreBreakdown.missingEducation) {
      actions.push({
        id: `action-${priority++}`,
        priority: 'medium',
        category: 'education',
        title: 'Add Your Education',
        description: 'Include your degrees, certifications, and relevant coursework',
        impact: '+5 points',
        actionText: 'Add Education',
        completed: false
      });
    }

    // Low priority / growth actions
    if ((user.connections?.length || 0) < 10) {
      actions.push({
        id: `action-${priority++}`,
        priority: 'low',
        category: 'networking',
        title: 'Grow Your Network to 10+ Connections',
        description: 'Connect with colleagues, classmates, and industry professionals',
        impact: '+5 points',
        currentProgress: user.connections?.length || 0,
        targetProgress: 10,
        actionText: 'Find Connections',
        completed: false
      });
    }

    if (!scoreBreakdown.recentActivity) {
      actions.push({
        id: `action-${priority++}`,
        priority: 'low',
        category: 'engagement',
        title: 'Stay Active on the Platform',
        description: 'Post updates, engage with content, and maintain an active presence',
        impact: '+5 points',
        actionText: 'Create Post',
        completed: false
      });
    }

    return actions;
  }

  static generateKeywordSuggestions(user) {
    // Industry-specific keyword suggestions
    const industryKeywords = {
      'software': ['Full-Stack', 'Frontend', 'Backend', 'DevOps', 'Cloud', 'Agile', 'CI/CD'],
      'data': ['Data Science', 'Machine Learning', 'Analytics', 'Big Data', 'Python', 'SQL'],
      'design': ['UI/UX', 'Product Design', 'Figma', 'Adobe Creative Suite', 'User Research'],
      'marketing': ['Digital Marketing', 'SEO', 'Content Strategy', 'Social Media', 'Analytics'],
      'business': ['Strategy', 'Operations', 'Project Management', 'Leadership', 'Analysis']
    };

    const suggestions = [];
    const userText = `${user.headline} ${user.bio}`.toLowerCase();

    // Detect industry from user's profile
    for (const [industry, keywords] of Object.entries(industryKeywords)) {
      if (userText.includes(industry)) {
        keywords.forEach(keyword => {
          if (!userText.includes(keyword.toLowerCase())) {
            suggestions.push({
              keyword,
              category: industry,
              reason: `Commonly searched in ${industry} roles`
            });
          }
        });
      }
    }

    return suggestions.slice(0, 5); // Top 5 suggestions
  }
}