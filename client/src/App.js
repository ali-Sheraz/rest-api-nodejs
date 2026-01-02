import React, { Component } from "react";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import "bootstrap/dist/css/bootstrap.css";
import "./App.css";

import { BrowserRouter as Router, Switch, Route, Link } from "react-router-dom";

import CreateUser from "./components/create-user.component";
import LoginUser from "./components/login-user.component";
import driverProfile from "./components/driver.component";
import shipperProfile from "./components/shipper.component";
import resetPassword from "./components/reset-user.component";
import renewPassword from "./components/renew-psw.component";
import Dashboard from "./components/dashboard.component";
import Notifications from "./components/notifications.component";
import Rating from "./components/rating.component";
import SearchLoads from "./components/search-loads.component";
// import LoginContextProvider from "./contexts/LoginContext";


class App extends Component {

  constructor(props) {
    super(props);
    this.handleLoginClick = this.handleLoginClick.bind(this);
    this.handleLogoutClick = this.handleLogoutClick.bind(this);

    this.state = {
      isLoggedIn: false
    }
  }

  handleLoginClick() {
   
    if (!localStorage.getItem("token")) {
      window.location.href = '/login';
    } 
    this.setState({isLoggedIn: true});
  }

  handleLogoutClick() {
    localStorage.clear("token", "role");
    window.location.href = '/';
    this.setState({isLoggedIn: false});
  }

  updateData = (value) => {
    this.setState({ isLoggedIn: value })
  }
  render () {
    // const Token = localStorage.getItem('token', token);
    return (
      <Router>
        {/* <LoginContextProvider> */}
          <div className="App">
            <header className="App-header">
              <Navbar bg="dark" variant="dark">
                <Container>

                  <Navbar.Brand>
                    <Link to={"/"} className="nav-link">
                      GO service for goods transportation
                    </Link>
                  </Navbar.Brand>

                  <Nav className="justify-content-end">
                    {!this.state.isLoggedIn && !localStorage.getItem("token") ? (
                      <>
                        <Nav>
                          <Link to={"/"} className="nav-link">
                            Create Account
                          </Link>
                        </Nav>
                        <Nav>
                          <Link to={"/login"} className="nav-link" onClick={this.handleLoginClick}>
                            Sign in
                          </Link>
                        </Nav>
                      </>
                    ) : (
                      <>
                        <Nav>
                          <Link to={"/dashboard"} className="nav-link">
                            Dashboard
                          </Link>
                        </Nav>
                        <Nav>
                          <Link to={"/search"} className="nav-link">
                            Search Loads
                          </Link>
                        </Nav>
                        <Nav>
                          <Link to={"/notifications"} className="nav-link">
                            Notifications
                          </Link>
                        </Nav>
                        <Nav>
                          <Link to={localStorage.getItem("role") === "driver" ? "/driver" : "/shipper"} className="nav-link">
                            Profile
                          </Link>
                        </Nav>
                        <Nav>
                          <Link to={"/login"} className="nav-link" onClick={this.handleLogoutClick}>
                            Sign out
                          </Link>
                        </Nav>
                      </>
                    )}
                  </Nav>
                
                </Container>
              </Navbar>
            </header>

            <Container>
              <Row>
                <Col md={12}>
                  <div className="wrapper">
                    <Switch>
                      <Route exact path='/' component={CreateUser} />
                      <Route path="/users" component={CreateUser} />
                      <Route exact path="/login" render={props => <LoginUser updateData={this.updateData} {...props}/>} />
                      <Route path="/driver" component={driverProfile} />
                      <Route path="/shipper" component={shipperProfile} />
                      <Route path="/reset" component={resetPassword} />
                      <Route path="/api/resetpassword/auth/:token" component={renewPassword} />
                      <Route path="/dashboard" component={Dashboard} />
                      <Route path="/notifications" component={Notifications} />
                      <Route path="/rating/:loadId?" component={Rating} />
                      <Route path="/search" component={SearchLoads} />
                    </Switch>
                  </div>
                </Col>
              </Row>
            </Container>
          </div>
        {/* </LoginContextProvider> */}
      </Router>);
  }
}

export default App;
