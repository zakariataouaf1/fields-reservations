import React, { useState, useEffect } from "react";
import { usePlayerProfile } from "../../context/PlayerProfileContext";
import { useAuth } from "../../context/AuthContext";
import { useParams } from "react-router-dom";
import userApi from "../../services/user/userApi";
import toast from "react-hot-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function PlayerReviews() {
  const { profile, loading, error, fetchPlayerOverview } = usePlayerProfile();
  const { user } = useAuth();
  const { userName } = useParams(); // Get username from URL
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [editData, setEditData] = useState({ rating: 5, comment: "" });

  // Initialize reviews from profile data
  useEffect(() => {
    if (profile && profile.reviews) {
      setReviews(profile.reviews);
    }
  }, [profile]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!profile) return <div>No profile data available.</div>;

  // Check if current user has already reviewed this player
  const userExistingReview = reviews.find(
    (review) => review.reviewer.username === user?.username
  );

  // Function to render star ratings
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <svg
        key={index}
        className={`w-4 h-4 ${
          index < rating ? "text-emerald-500" : "text-gray-300"
        }`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  // Function to render interactive star ratings for forms
  const renderInteractiveStars = (rating, onRatingChange) => {
    return Array.from({ length: 5 }, (_, index) => (
      <button
        key={index}
        type="button"
        onClick={() => onRatingChange(index + 1)}
        className="focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 rounded"
      >
        <svg
          className={`w-6 h-6 ${
            index < rating ? "text-emerald-500" : "text-gray-300"
          } hover:text-emerald-400 transition-colors`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      </button>
    ));
  };

  // Function to get reviewer initials
  const getReviewerInitials = (reviewer) => {
    if (reviewer.first_name && reviewer.last_name) {
      return `${reviewer.first_name[0]}${reviewer.last_name[0]}`;
    } else if (reviewer.username) {
      return reviewer.username.slice(0, 2).toUpperCase();
    }
    return "??";
  };

  // Function to get reviewer display name
  const getReviewerName = (reviewer) => {
    if (reviewer.first_name && reviewer.last_name) {
      return `${reviewer.first_name} ${reviewer.last_name}`;
    } else if (reviewer.username) {
      return reviewer.username;
    }
    return "Anonymous";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No date";
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const handleRatingChange = (rating) => {
    setNewReview((prev) => ({ ...prev, rating }));
  };

  const handleEditRatingChange = (rating) => {
    setEditData((prev) => ({ ...prev, rating }));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.comment.trim()) return;

    setIsSubmitting(true);
    try {
      // Create new review object for API
      const reviewData = {
        rating: newReview.rating,
        comment: newReview.comment,
        reviewer_id: user.id,
        reviewed_player_username: userName, // From URL params
      };
      console.log(reviewData);
      // Call the API to save to database
      const response = await userApi.postReviewPlayer(reviewData);

      // Reset form
      setNewReview({ rating: 5, comment: "" });

      // Refetch the profile data to get updated reviews
      await fetchPlayerOverview(userName);

      console.log("Review submitted successfully to database!");
      toast.success("Review submitted successfully!");
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review.review_id);
    setEditData({
      rating: review.rating,
      comment: review.comment,
    });
  };

  const handleUpdateReview = async (reviewId) => {
    if (!editData.comment.trim()) return;

    try {
      // Call API to update review
      const updateData = {
        review_id: reviewId,
        user_id: user.id,
        rating: editData.rating,
        comment: editData.comment,
      };

      await userApi.updateReviewPlayer(updateData);

      // Update local state
      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.review_id === reviewId
            ? { ...review, rating: editData.rating, comment: editData.comment }
            : review
        )
      );

      setEditingReview(null);
      setEditData({ rating: 5, comment: "" });
      toast.success("Review updated successfully!");
    } catch (error) {
      console.error("Error updating review:", error);
      toast.error("Failed to update review. Please try again.");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      // Call API to delete review
      await userApi.deleteReviewPlayer(reviewId, user.id);

      // Refetch the profile data to get updated reviews
      await fetchPlayerOverview(userName);

      toast.success("Review deleted successfully!");
    } catch (error) {
      console.error("Error deleting review:", error);
      toast.error("Failed to delete review. Please try again.");
    }
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
    setEditData({ rating: 5, comment: "" });
  };

  const canLeaveReview = user && user.id !== profile.id && !userExistingReview;

  return (
    <div className="bg-white border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-3">
          <svg
            className="w-5 h-5 text-emerald-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.518 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
            />
          </svg>
          Professional Reviews
          {reviews.length > 0 && (
            <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              {reviews.length}
            </span>
          )}
        </h3>
        <p className="text-gray-600 mt-1 text-sm">
          Professional feedback from colleagues and partners
        </p>
      </div>

      {/* Review Form */}
      {!user ? (
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <p className="text-gray-700">
              Please{" "}
              <span className="text-emerald-600 font-medium">sign in</span> to
              leave a review
            </p>
          </div>
        </div>
      ) : user.id === profile.user_info.id ? (
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-gray-700">You cannot review your own profile</p>
          </div>
        </div>
      ) : userExistingReview ? (
        <div className="p-6 bg-blue-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <svg
              className="w-5 h-5 text-blue-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-blue-800">
              You have already reviewed this player. You can edit or delete your
              review below.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-6 border-b border-gray-200">
          <h4 className="font-medium text-gray-900 mb-4">Leave a Review</h4>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Rating Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating
              </label>
              <div className="flex items-center space-x-1">
                {renderInteractiveStars(newReview.rating, handleRatingChange)}
              </div>
            </div>

            {/* Comment Textarea */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Review
              </label>
              <textarea
                value={newReview.comment}
                onChange={(e) =>
                  setNewReview((prev) => ({ ...prev, comment: e.target.value }))
                }
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none transition-colors"
                placeholder="Share your professional experience working with this player..."
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !newReview.comment.trim()}
              className="px-4 py-2 bg-emerald-600 text-white font-medium rounded hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Submitting...
                </span>
              ) : (
                "Submit Review"
              )}
            </button>
          </form>
        </div>
      )}

      <div className="p-6">
        {reviews && reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <div
                key={review.review_id}
                className="bg-gray-50 p-4 rounded border border-gray-200 hover:bg-gray-100 transition-colors"
              >
                {editingReview === review.review_id ? (
                  // Edit Mode
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3 mb-3">
                      <div className="flex-shrink-0">
                        {review.reviewer.photo ? (
                          <img
                            src={review.reviewer.photo}
                            alt={getReviewerName(review.reviewer)}
                            className="w-8 h-8 rounded-full object-cover border border-gray-200"
                          />
                        ) : (
                          <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white font-medium text-xs">
                            {getReviewerInitials(review.reviewer)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 text-sm truncate">
                          {getReviewerName(review.reviewer)}
                        </h4>
                        <span className="text-xs text-gray-500">
                          {formatDate(review.review_date)}
                        </span>
                      </div>
                    </div>

                    {/* Edit Rating */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Rating
                      </label>
                      <div className="flex items-center space-x-1">
                        {renderInteractiveStars(
                          editData.rating,
                          handleEditRatingChange
                        )}
                      </div>
                    </div>

                    {/* Edit Comment */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Comment
                      </label>
                      <textarea
                        value={editData.comment}
                        onChange={(e) =>
                          setEditData((prev) => ({
                            ...prev,
                            comment: e.target.value,
                          }))
                        }
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none transition-colors text-sm"
                        required
                      />
                    </div>

                    {/* Edit Actions */}
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => handleUpdateReview(review.review_id)}
                        disabled={!editData.comment.trim()}
                        className="px-3 py-1 bg-emerald-600 text-white text-xs font-medium rounded hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="px-3 py-1 bg-gray-300 text-gray-700 text-xs font-medium rounded hover:bg-gray-400 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <>
                    <div className="flex items-start space-x-3 mb-3">
                      <div className="flex-shrink-0">
                        {review.reviewer.photo ? (
                          <img
                            src={review.reviewer.photo}
                            alt={getReviewerName(review.reviewer)}
                            className="w-8 h-8 rounded-full object-cover border border-gray-200"
                          />
                        ) : (
                          <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white font-medium text-xs">
                            {getReviewerInitials(review.reviewer)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 text-sm truncate">
                          {getReviewerName(review.reviewer)}
                        </h4>
                        <span className="text-xs text-gray-500">
                          {formatDate(review.review_date)}
                        </span>
                      </div>

                      {/* Action buttons for review owner */}
                      {user && review.reviewer.username === user.username && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEditReview(review)}
                            className="p-1 text-gray-400 hover:text-emerald-600 transition-colors"
                            title="Edit review"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <button
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete review"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Review
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this review?
                                  This action cannot be undone and will
                                  permanently remove your review from this
                                  player's profile.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() =>
                                    handleDeleteReview(review.review_id)
                                  }
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete Review
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-1 mb-3">
                      {renderStars(review.rating)}
                      <span className="text-xs text-gray-600 ml-1">
                        {review.rating}/5
                      </span>
                    </div>

                    <p className="text-gray-700 text-sm leading-relaxed line-clamp-4">
                      {review.comment}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <svg
              className="w-12 h-12 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <p className="text-gray-500 font-medium">No reviews available</p>
            <p className="text-gray-400 text-sm mt-1">
              Be the first to leave a professional review
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
