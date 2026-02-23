const Story = require("../models/story.model");

exports.createStory = async (req, res) => {
  try {
    const story = await Story.create({
      userId: req.user.id,
      imageUrl: req.body.imageUrl,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    res.json(story);
  } catch (err) {
    res.status(500).json({ message: "Error creating story" });
  }
};

exports.getStories = async (req, res) => {
    try {
      const stories = await Story.find({
        expiresAt: { $gt: new Date() }
      }).populate("userId");
  
      res.json(stories);
    } catch (err) {
      res.status(500).json({ message: "Error fetching stories" });
    }
  };


  exports.viewStory = async (req, res) => {
    try {
      const story = await Story.findById(req.params.id);
  
      const alreadyViewed = story.views.find(
        v => v.userId.toString() === req.user.id
      );
  
      if (!alreadyViewed) {
        story.views.push({ userId: req.user.id });
        await story.save();
      }
  
      res.json({ message: "Viewed" });
    } catch (err) {
      res.status(500).json({ message: "Error" });
    }
  };
  