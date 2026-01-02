import React, { Component } from "react";
import axios from 'axios';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import Table from 'react-bootstrap/Table';
import Spinner from 'react-bootstrap/Spinner';

export default class SearchLoads extends Component {
  constructor(props) {
    super(props);
    this.state = {
      status: '',
      state: '',
      minPayload: '',
      maxPayload: '',
      pickupLocation: '',
      deliveryLocation: '',
      loads: [],
      pagination: {},
      loading: false,
      page: 1
    };

    this.onChangeStatus = this.onChangeStatus.bind(this);
    this.onChangeState = this.onChangeState.bind(this);
    this.onChangeMinPayload = this.onChangeMinPayload.bind(this);
    this.onChangeMaxPayload = this.onChangeMaxPayload.bind(this);
    this.onChangePickupLocation = this.onChangePickupLocation.bind(this);
    this.onChangeDeliveryLocation = this.onChangeDeliveryLocation.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidMount() {
    this.searchLoads();
  }

  onChangeStatus(e) {
    this.setState({ status: e.target.value });
  }

  onChangeState(e) {
    this.setState({ state: e.target.value });
  }

  onChangeMinPayload(e) {
    this.setState({ minPayload: e.target.value });
  }

  onChangeMaxPayload(e) {
    this.setState({ maxPayload: e.target.value });
  }

  onChangePickupLocation(e) {
    this.setState({ pickupLocation: e.target.value });
  }

  onChangeDeliveryLocation(e) {
    this.setState({ deliveryLocation: e.target.value });
  }

  searchLoads = (page = 1) => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }

    this.setState({ loading: true });

    const params = {
      page,
      limit: 10
    };

    if (this.state.status) params.status = this.state.status;
    if (this.state.state) params.state = this.state.state;
    if (this.state.minPayload) params.minPayload = this.state.minPayload;
    if (this.state.maxPayload) params.maxPayload = this.state.maxPayload;
    if (this.state.pickupLocation) params.pickupLocation = this.state.pickupLocation;
    if (this.state.deliveryLocation) params.deliveryLocation = this.state.deliveryLocation;

    axios.get('http://localhost:4000/api/search', {
      params,
      headers: { 'authorization': token }
    })
      .then(res => {
        this.setState({
          loads: res.data.loads,
          pagination: res.data.pagination,
          loading: false,
          page
        });
      })
      .catch(err => {
        console.error('Error searching loads:', err);
        this.setState({ loading: false });
      });
  }

  onSubmit(e) {
    e.preventDefault();
    this.searchLoads(1);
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
    const { loads, pagination, loading } = this.state;

    return (
      <Container className="mt-4">
        <h2 className="mb-4">Search Loads</h2>

        <Card className="mb-4">
          <Card.Header>
            <h4>Filters</h4>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={this.onSubmit}>
              <Row>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Status</Form.Label>
                    <Form.Control
                      as="select"
                      value={this.state.status}
                      onChange={this.onChangeStatus}
                    >
                      <option value="">All</option>
                      <option value="POSTED">Posted</option>
                      <option value="ASSIGNED">Assigned</option>
                      <option value="SHIPPED">Shipped</option>
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>State</Form.Label>
                    <Form.Control
                      type="text"
                      value={this.state.state}
                      onChange={this.onChangeState}
                      placeholder="Enter state"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Min Payload</Form.Label>
                    <Form.Control
                      type="number"
                      value={this.state.minPayload}
                      onChange={this.onChangeMinPayload}
                      placeholder="Min payload"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Max Payload</Form.Label>
                    <Form.Control
                      type="number"
                      value={this.state.maxPayload}
                      onChange={this.onChangeMaxPayload}
                      placeholder="Max payload"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Pickup Location</Form.Label>
                    <Form.Control
                      type="text"
                      value={this.state.pickupLocation}
                      onChange={this.onChangePickupLocation}
                      placeholder="Pickup location"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Delivery Location</Form.Label>
                    <Form.Control
                      type="text"
                      value={this.state.deliveryLocation}
                      onChange={this.onChangeDeliveryLocation}
                      placeholder="Delivery location"
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Button variant="primary" type="submit">
                Search
              </Button>
              <Button
                variant="secondary"
                className="ml-2"
                onClick={() => {
                  this.setState({
                    status: '',
                    state: '',
                    minPayload: '',
                    maxPayload: '',
                    pickupLocation: '',
                    deliveryLocation: ''
                  }, () => this.searchLoads(1));
                }}
              >
                Clear
              </Button>
            </Form>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <h4>Results</h4>
          </Card.Header>
          <Card.Body>
            {loading ? (
              <Spinner animation="border" role="status">
                <span className="sr-only">Loading...</span>
              </Spinner>
            ) : loads.length === 0 ? (
              <p className="text-muted">No loads found</p>
            ) : (
              <>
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
                    {loads.map((load, index) => (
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
                {pagination.pages > 1 && (
                  <div className="mt-3">
                    <Button
                      variant="outline-primary"
                      disabled={pagination.page === 1}
                      onClick={() => this.searchLoads(pagination.page - 1)}
                      className="mr-2"
                    >
                      Previous
                    </Button>
                    <span className="mx-2">
                      Page {pagination.page} of {pagination.pages}
                    </span>
                    <Button
                      variant="outline-primary"
                      disabled={pagination.page === pagination.pages}
                      onClick={() => this.searchLoads(pagination.page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </Card.Body>
        </Card>
      </Container>
    );
  }
}

