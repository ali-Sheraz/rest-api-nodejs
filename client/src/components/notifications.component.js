import React, { Component } from "react";
import axios from 'axios';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import ListGroup from 'react-bootstrap/ListGroup';
import Spinner from 'react-bootstrap/Spinner';

export default class Notifications extends Component {
  constructor(props) {
    super(props);
    this.state = {
      notifications: [],
      unreadCount: 0,
      loading: true
    };
  }

  componentDidMount() {
    this.fetchNotifications();
    this.fetchUnreadCount();
    
    // Refresh notifications every 30 seconds
    this.interval = setInterval(() => {
      this.fetchNotifications();
      this.fetchUnreadCount();
    }, 30000);
  }

  componentWillUnmount() {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }

  fetchNotifications = () => {
    const userId = localStorage.getItem('id');
    const token = localStorage.getItem('token');

    if (!userId || !token) {
      window.location.href = '/login';
      return;
    }

    axios.get(`http://localhost:4000/api/notifications/${userId}`, {
      headers: { 'authorization': token }
    })
      .then(res => {
        this.setState({ notifications: res.data, loading: false });
      })
      .catch(err => {
        console.error('Error fetching notifications:', err);
        this.setState({ loading: false });
      });
  }

  fetchUnreadCount = () => {
    const userId = localStorage.getItem('id');
    const token = localStorage.getItem('token');

    if (!userId || !token) return;

    axios.get(`http://localhost:4000/api/notifications/unread/${userId}`, {
      headers: { 'authorization': token }
    })
      .then(res => {
        this.setState({ unreadCount: res.data.count });
      })
      .catch(err => {
        console.error('Error fetching unread count:', err);
      });
  }

  markAsRead = (notificationId) => {
    const token = localStorage.getItem('token');

    axios.put(`http://localhost:4000/api/notifications/read/${notificationId}`, {}, {
      headers: { 'authorization': token }
    })
      .then(() => {
        this.fetchNotifications();
        this.fetchUnreadCount();
      })
      .catch(err => {
        console.error('Error marking notification as read:', err);
      });
  }

  markAllAsRead = () => {
    const userId = localStorage.getItem('id');
    const token = localStorage.getItem('token');

    axios.put(`http://localhost:4000/api/notifications/read-all/${userId}`, {}, {
      headers: { 'authorization': token }
    })
      .then(() => {
        this.fetchNotifications();
        this.fetchUnreadCount();
      })
      .catch(err => {
        console.error('Error marking all as read:', err);
      });
  }

  getTypeBadgeVariant(type) {
    switch(type) {
      case 'load_assigned':
        return 'info';
      case 'load_completed':
        return 'success';
      case 'status_update':
        return 'warning';
      default:
        return 'secondary';
    }
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  render() {
    const { notifications, unreadCount, loading } = this.state;

    if (loading) {
      return (
        <Container className="mt-4">
          <Spinner animation="border" role="status">
            <span className="sr-only">Loading...</span>
          </Spinner>
        </Container>
      );
    }

    return (
      <Container className="mt-4">
        <Row className="mb-3">
          <Col>
            <h2>Notifications</h2>
            {unreadCount > 0 && (
              <Badge variant="danger" className="ml-2">
                {unreadCount} unread
              </Badge>
            )}
          </Col>
          <Col xs="auto">
            {unreadCount > 0 && (
              <Button variant="outline-primary" size="sm" onClick={this.markAllAsRead}>
                Mark all as read
              </Button>
            )}
          </Col>
        </Row>

        <Card>
          <ListGroup variant="flush">
            {notifications.length === 0 ? (
              <ListGroup.Item>
                <p className="text-muted text-center mb-0">No notifications</p>
              </ListGroup.Item>
            ) : (
              notifications.map((notification) => (
                <ListGroup.Item
                  key={notification._id}
                  className={!notification.read ? 'bg-light' : ''}
                  style={{ cursor: 'pointer' }}
                  onClick={() => !notification.read && this.markAsRead(notification._id)}
                >
                  <Row>
                    <Col>
                      <div className="d-flex align-items-center">
                        {!notification.read && (
                          <Badge variant="danger" className="mr-2">New</Badge>
                        )}
                        <Badge variant={this.getTypeBadgeVariant(notification.type)} className="mr-2">
                          {notification.type}
                        </Badge>
                        <div>
                          <h5 className="mb-1">{notification.title}</h5>
                          <p className="mb-1">{notification.message}</p>
                          <small className="text-muted">
                            {this.formatDate(notification.createdAt)}
                          </small>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </ListGroup.Item>
              ))
            )}
          </ListGroup>
        </Card>
      </Container>
    );
  }
}

