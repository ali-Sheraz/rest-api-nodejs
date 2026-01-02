import React, { Component } from "react";
import axios from 'axios';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import Table from 'react-bootstrap/Table';
import Spinner from 'react-bootstrap/Spinner';

export default class Dashboard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      stats: {},
      recentLoads: [],
      loading: true
    };
  }

  componentDidMount() {
    const userId = localStorage.getItem('id');
    const token = localStorage.getItem('token');

    if (!userId || !token) {
      window.location.href = '/login';
      return;
    }

    // Fetch dashboard statistics
    axios.get(`http://localhost:4000/api/dashboard/stats/${userId}`, {
      headers: { 'authorization': token }
    })
      .then(res => {
        this.setState({ stats: res.data });
      })
      .catch(err => {
        console.error('Error fetching stats:', err);
      });

    // Fetch recent loads
    axios.get(`http://localhost:4000/api/dashboard/recent-loads/${userId}`, {
      headers: { 'authorization': token }
    })
      .then(res => {
        this.setState({ recentLoads: res.data, loading: false });
      })
      .catch(err => {
        console.error('Error fetching recent loads:', err);
        this.setState({ loading: false });
      });
  }

  getStatusBadgeVariant(status) {
    switch(status) {
      case 'POSTED':
        return 'warning';
      case 'ASSIGNED':
        return 'info';
      case 'SHIPPED':
        return 'success';
      default:
        return 'secondary';
    }
  }

  render() {
    const { stats, recentLoads, loading } = this.state;
    const role = localStorage.getItem('role');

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
        <h2 className="mb-4">Dashboard</h2>
        
        <Row className="mb-4">
          {role === 'shipper' ? (
            <>
              <Col md={3} className="mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>Total Loads</Card.Title>
                    <h2>{stats.totalLoads || 0}</h2>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} className="mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>Posted</Card.Title>
                    <h2 className="text-warning">{stats.postedLoads || 0}</h2>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} className="mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>Assigned</Card.Title>
                    <h2 className="text-info">{stats.assignedLoads || 0}</h2>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} className="mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>Shipped</Card.Title>
                    <h2 className="text-success">{stats.shippedLoads || 0}</h2>
                  </Card.Body>
                </Card>
              </Col>
            </>
          ) : role === 'driver' ? (
            <>
              <Col md={3} className="mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>Total Loads</Card.Title>
                    <h2>{stats.totalLoads || 0}</h2>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} className="mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>Active</Card.Title>
                    <h2 className="text-info">{stats.activeLoads || 0}</h2>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} className="mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>Completed</Card.Title>
                    <h2 className="text-success">{stats.completedLoads || 0}</h2>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} className="mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>Average Rating</Card.Title>
                    <h2 className="text-warning">{stats.averageRating || 'N/A'}</h2>
                    <small>{stats.totalRatings || 0} ratings</small>
                  </Card.Body>
                </Card>
              </Col>
            </>
          ) : null}
        </Row>

        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h4>Recent Loads</h4>
              </Card.Header>
              <Card.Body>
                {recentLoads.length === 0 ? (
                  <p>No loads found</p>
                ) : (
                  <Table striped bordered hover>
                    <thead>
                      <tr>
                        <th>Status</th>
                        <th>State</th>
                        <th>Payload</th>
                        <th>Pickup</th>
                        <th>Delivery</th>
                        <th>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentLoads.map((load, index) => (
                        <tr key={index}>
                          <td>
                            <Badge variant={this.getStatusBadgeVariant(load.status)}>
                              {load.status}
                            </Badge>
                          </td>
                          <td>{load.state || 'N/A'}</td>
                          <td>{load.payload || 'N/A'}</td>
                          <td>{load.pickupLocation || 'N/A'}</td>
                          <td>{load.deliveryLocation || 'N/A'}</td>
                          <td>{load.createdAt ? new Date(load.createdAt).toLocaleDateString() : 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }
}

