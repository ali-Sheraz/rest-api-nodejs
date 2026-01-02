import React, { Component } from "react";
import axios from 'axios';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import Alert from 'react-bootstrap/Alert';

export default class Rating extends Component {
  constructor(props) {
    super(props);
    this.state = {
      loadId: props.match?.params?.loadId || '',
      rating: 0,
      comment: '',
      submitted: false,
      error: '',
      userRatings: []
    };

    this.onChangeRating = this.onChangeRating.bind(this);
    this.onChangeComment = this.onChangeComment.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidMount() {
    const userId = localStorage.getItem('id');
    const token = localStorage.getItem('token');

    if (!userId || !token) {
      window.location.href = '/login';
      return;
    }

    // Fetch user's ratings if userId is available
    if (userId) {
      this.fetchUserRatings(userId);
    }
  }

  fetchUserRatings = (userId) => {
    const token = localStorage.getItem('token');

    axios.get(`http://localhost:4000/api/ratings/user/${userId}`, {
      headers: { 'authorization': token }
    })
      .then(res => {
        this.setState({ userRatings: res.data });
      })
      .catch(err => {
        console.error('Error fetching ratings:', err);
      });
  }

  onChangeRating(e) {
    this.setState({ rating: parseInt(e.target.value) });
  }

  onChangeComment(e) {
    this.setState({ comment: e.target.value });
  }

  onSubmit(e) {
    e.preventDefault();

    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('id');
    const { loadId, rating, comment } = this.state;

    if (!loadId) {
      this.setState({ error: 'Load ID is required' });
      return;
    }

    if (rating < 1 || rating > 5) {
      this.setState({ error: 'Please select a rating between 1 and 5' });
      return;
    }

    // Get the other user's ID (if shipper rates driver, or driver rates shipper)
    // This would need to be passed as a prop or fetched from the load
    const ratedTo = this.props.ratedTo || userId; // This should be the other party

    const ratingData = {
      loadId,
      ratedBy: userId,
      ratedTo,
      rating,
      comment
    };

    axios.post('http://localhost:4000/api/ratings', ratingData, {
      headers: { 'authorization': token }
    })
      .then(res => {
        this.setState({ submitted: true, error: '' });
        setTimeout(() => {
          this.props.history?.goBack();
        }, 2000);
      })
      .catch(err => {
        this.setState({ 
          error: err.response?.data || 'Error submitting rating' 
        });
      });
  }

  renderStars(rating) {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  render() {
    const { rating, comment, submitted, error, userRatings } = this.state;

    if (submitted) {
      return (
        <Container className="mt-4">
          <Alert variant="success">
            <Alert.Heading>Rating Submitted!</Alert.Heading>
            <p>Thank you for your feedback. Redirecting...</p>
          </Alert>
        </Container>
      );
    }

    return (
      <Container className="mt-4">
        <Row>
          <Col md={6}>
            <Card>
              <Card.Header>
                <h4>Rate Your Experience</h4>
              </Card.Header>
              <Card.Body>
                {error && (
                  <Alert variant="danger">{error}</Alert>
                )}
                <Form onSubmit={this.onSubmit}>
                  <Form.Group>
                    <Form.Label>Rating (1-5 stars)</Form.Label>
                    <Form.Control
                      as="select"
                      value={rating}
                      onChange={this.onChangeRating}
                      required
                    >
                      <option value={0}>Select rating</option>
                      <option value={1}>1 - Poor</option>
                      <option value={2}>2 - Fair</option>
                      <option value={3}>3 - Good</option>
                      <option value={4}>4 - Very Good</option>
                      <option value={5}>5 - Excellent</option>
                    </Form.Control>
                    {rating > 0 && (
                      <div className="mt-2">
                        <Badge variant="warning" style={{ fontSize: '1.2em' }}>
                          {this.renderStars(rating)}
                        </Badge>
                      </div>
                    )}
                  </Form.Group>

                  <Form.Group>
                    <Form.Label>Comment (Optional)</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      value={comment}
                      onChange={this.onChangeComment}
                      placeholder="Share your experience..."
                    />
                  </Form.Group>

                  <Button variant="primary" type="submit" block>
                    Submit Rating
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6}>
            <Card>
              <Card.Header>
                <h4>Your Ratings</h4>
              </Card.Header>
              <Card.Body>
                {userRatings.length === 0 ? (
                  <p className="text-muted">No ratings yet</p>
                ) : (
                  <div>
                    {userRatings.map((rating, index) => (
                      <div key={index} className="mb-3 pb-3 border-bottom">
                        <div className="d-flex justify-content-between">
                          <Badge variant="warning">
                            {this.renderStars(rating.rating)}
                          </Badge>
                          <small className="text-muted">
                            {new Date(rating.createdAt).toLocaleDateString()}
                          </small>
                        </div>
                        {rating.comment && (
                          <p className="mt-2 mb-0">{rating.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }
}

