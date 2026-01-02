// Imports
import 'cypress-plugin-api'

// Test Data and Utilities
const testUsers = {
  shipper: {
    email: 'shipper@test.com',
    password: 'Test123!',
    role: 'shipper'
  },
  driver: {
    email: 'driver@test.com', 
    password: 'Test123!',
    role: 'driver'
  }
}

const apiEndpoints = {
  login: '/api/auth/login',
  dashboard: '/api/dashboard',
  ratings: '/api/ratings',
  notifications: '/api/notifications',
  loads: '/api/loads'
}

// Helper Functions
const loginUser = (userType) => {
  return cy.request({
    method: 'POST',
    url: `${Cypress.env('API_BASE_URL')}${apiEndpoints.login}`,
    body: testUsers[userType]
  }).then((response) => {
    expect(response.status).to.eq(200)
    const token = response.body.token
    const userId = response.body.user.id
    cy.wrap({ token, userId }).as(`${userType}Auth`)
    return { token, userId }
  })
}

const createTestLoad = (shipperToken, status = 'POSTED') => {
  return cy.request({
    method: 'POST',
    url: `${Cypress.env('API_BASE_URL')}/api/loads`,
    headers: { Authorization: `Bearer ${shipperToken}` },
    body: {
      pickupLocation: 'New York, NY',
      deliveryLocation: 'Los Angeles, CA',
      weight: 1000,
      status: status,
      description: 'Test load for automation'
    }
  })
}

// Dashboard Functionality Tests
describe('Dashboard Functionality', () => {
  beforeEach(() => {
    // Setup test data
    cy.task('cleanDatabase')
    cy.task('seedTestData')
  })

  it('Test Case 1: Verify Dashboard Statistics for Shipper User', () => {
    // Step 1: Login as a shipper user
    loginUser('shipper').then(({ token, userId }) => {
      
      // Create test loads in various states
      createTestLoad(token, 'POSTED')
      createTestLoad(token, 'ASSIGNED') 
      createTestLoad(token, 'SHIPPED')

      // Step 2: Navigate to the dashboard page
      cy.visit('/dashboard', {
        onBeforeLoad: (win) => {
          win.localStorage.setItem('authToken', token)
        }
      })

      // Step 3: Call GET /api/dashboard/stats/:userId endpoint
      cy.request({
        method: 'GET',
        url: `${Cypress.env('API_BASE_URL')}/api/dashboard/stats/${userId}`,
        headers: { Authorization: `Bearer ${token}` }
      }).then((response) => {
        expect(response.status).to.eq(200)
        
        // Step 4: Verify the response contains total loads count
        expect(response.body).to.have.property('totalLoads')
        expect(response.body.totalLoads).to.be.a('number')
        
        // Step 5: Verify the response contains posted loads count
        expect(response.body).to.have.property('postedLoads')
        expect(response.body.postedLoads).to.be.a('number')
        
        // Step 6: Verify the response contains assigned loads count
        expect(response.body).to.have.property('assignedLoads')
        expect(response.body.assignedLoads).to.be.a('number')
        
        // Step 7: Verify the response contains shipped loads count
        expect(response.body).to.have.property('shippedLoads')
        expect(response.body.shippedLoads).to.be.a('number')
        
        // Verify statistics accuracy
        expect(response.body.totalLoads).to.eq(
          response.body.postedLoads + response.body.assignedLoads + response.body.shippedLoads
        )
      })
    })
  })

  it('Test Case 12: Verify Dashboard Statistics for Driver User', () => {
    // Step 1: Login as a driver user
    loginUser('driver').then(({ token, userId }) => {
      
      // Step 2: Navigate to the dashboard page
      cy.visit('/dashboard', {
        onBeforeLoad: (win) => {
          win.localStorage.setItem('authToken', token)
        }
      })

      // Step 3: Call GET /api/dashboard/stats/:userId endpoint
      cy.request({
        method: 'GET',
        url: `${Cypress.env('API_BASE_URL')}/api/dashboard/stats/${userId}`,
        headers: { Authorization: `Bearer ${token}` }
      }).then((response) => {
        expect(response.status).to.eq(200)
        
        // Step 4-6: Verify driver-specific statistics
        expect(response.body).to.have.property('totalLoads')
        expect(response.body).to.have.property('activeLoads')
        expect(response.body).to.have.property('completedLoads')
        
        // Step 7: Verify the response contains average rating value
        expect(response.body).to.have.property('averageRating')
        expect(response.body.averageRating).to.be.a('number')
      })
    })
  })

  it('Test Case 9: Dashboard Component Rendering Test', () => {
    loginUser('shipper').then(({ token }) => {
      // Step 1-2: Login and navigate to dashboard
      cy.visit('/dashboard', {
        onBeforeLoad: (win) => {
          win.localStorage.setItem('authToken', token)
        }
      })

      // Step 3: Verify the statistics section is rendered
      cy.get('[data-testid="dashboard-statistics"]').should('be.visible')
      
      // Step 4: Verify the recent loads section is rendered
      cy.get('[data-testid="recent-loads-section"]').should('be.visible')
      
      // Step 5: Verify appropriate role-specific widgets are displayed
      cy.get('[data-testid="shipper-widgets"]').should('be.visible')
      
      // Step 6: Check that all dashboard components load without errors
      cy.get('.error-message').should('not.exist')
      cy.window().then((win) => {
        expect(win.console.error).to.not.have.been.called
      })
    })
  })

  it('Test Case 19: Validate Recent Loads Display on Dashboard', () => {
    loginUser('shipper').then(({ token, userId }) => {
      // Create more than 10 loads for testing
      for (let i = 0; i < 15; i++) {
        createTestLoad(token)
      }

      // Step 3: Call GET /api/dashboard/recent-loads/:userId endpoint
      cy.request({
        method: 'GET',
        url: `${Cypress.env('API_BASE_URL')}/api/dashboard/recent-loads/${userId}`,
        headers: { Authorization: `Bearer ${token}` }
      }).then((response) => {
        expect(response.status).to.eq(200)
        
        // Step 4: Verify the response contains exactly 10 loads
        expect(response.body.loads).to.have.length(10)
        
        // Step 5: Verify loads are sorted by creation date (newest first)
        const loads = response.body.loads
        for (let i = 0; i < loads.length - 1; i++) {
          const currentDate = new Date(loads[i].createdAt)
          const nextDate = new Date(loads[i + 1].createdAt)
          expect(currentDate.getTime()).to.be.gte(nextDate.getTime())
        }
        
        // Step 6: Verify each load contains complete information
        loads.forEach(load => {
          expect(load).to.have.all.keys(['id', 'status', 'pickupLocation', 'deliveryLocation', 'weight', 'createdAt'])
        })
      })
    })
  })
})

// Rating System Tests
describe('Rating System', () => {
  let shipperAuth, driverAuth, testLoad

  beforeEach(() => {
    cy.task('cleanDatabase')
    cy.task('seedTestData')
    
    // Setup users and test load
    loginUser('shipper').then((auth) => {
      shipperAuth = auth
      return loginUser('driver')
    }).then((auth) => {
      driverAuth = auth
      return createTestLoad(shipperAuth.token, 'SHIPPED')
    }).then((response) => {
      testLoad = response.body
    })
  })

  it('Test Case 2: Create Rating for Completed Load', () => {
    // Step 1: Login as shipper (already done in beforeEach)
    // Step 2: Navigate to the completed load details
    cy.visit(`/loads/${testLoad.id}`, {
      onBeforeLoad: (win) => {
        win.localStorage.setItem('authToken', shipperAuth.token)
      }
    })

    // Step 3: Submit a POST request to /api/ratings
    const ratingData = {
      loadId: testLoad.id,
      ratedBy: shipperAuth.userId,
      ratedTo: driverAuth.userId,
      rating: 4,
      comment: 'Great delivery service!'
    }

    cy.request({
      method: 'POST',
      url: `${Cypress.env('API_BASE_URL')}/api/ratings`,
      headers: { Authorization: `Bearer ${shipperAuth.token}` },
      body: ratingData
    }).then((response) => {
      // Step 4: Verify 201 Created response
      expect(response.status).to.eq(201)
      expect(response.body).to.have.property('id')
      
      // Step 5: Call GET /api/ratings/user/:driverId
      cy.request({
        method: 'GET',
        url: `${Cypress.env('API_BASE_URL')}/api/ratings/user/${driverAuth.userId}`,
        headers: { Authorization: `Bearer ${driverAuth.token}` }
      }).then((ratingsResponse) => {
        // Step 6: Verify the new rating appears in the driver's ratings
        expect(ratingsResponse.status).to.eq(200)
        const ratings = ratingsResponse.body.ratings
        const newRating = ratings.find(r => r.loadId === testLoad.id)
        expect(newRating).to.exist
        expect(newRating.rating).to.eq(4)
        expect(newRating.comment).to.eq('Great delivery service!')
      })
    })
  })

  it('Test Case 3: Prevent Rating Creation for Non-Shipped Load', () => {
    // Create a load with ASSIGNED status
    createTestLoad(shipperAuth.token, 'ASSIGNED').then((response) => {
      const assignedLoad = response.body

      // Step 2: Submit a POST request to /api/ratings for non-shipped load
      cy.request({
        method: 'POST',
        url: `${Cypress.env('API_BASE_URL')}/api/ratings`,
        headers: { Authorization: `Bearer ${shipperAuth.token}` },
        body: {
          loadId: assignedLoad.id,
          ratedBy: shipperAuth.userId,
          ratedTo: driverAuth.userId,
          rating: 4,
          comment: 'Test comment'
        },
        failOnStatusCode: false
      }).then((response) => {
        // Step 3: Verify the response is 400 Bad Request
        expect(response.status).to.eq(400)
        
        // Step 4: Verify the error message
        expect(response.body.message).to.include('only shipped loads can be rated')
      })
    })
  })

  it('Test Case 4: Prevent Duplicate Rating Creation', () => {
    // First, create a rating
    const ratingData = {
      loadId: testLoad.id,
      ratedBy: shipperAuth.userId,
      ratedTo: driverAuth.userId,
      rating: 4,
      comment: 'First rating'
    }

    cy.request({
      method: 'POST',
      url: `${Cypress.env('API_BASE_URL')}/api/ratings`,
      headers: { Authorization: `Bearer ${shipperAuth.token}` },
      body: ratingData
    }).then(() => {
      // Step 2: Submit a POST request with the same data
      cy.request({
        method: 'POST',
        url: `${Cypress.env('API_BASE_URL')}/api/ratings`,
        headers: { Authorization: `Bearer ${shipperAuth.token}` },
        body: ratingData,
        failOnStatusCode: false
      }).then((response) => {
        // Step 3: Verify the response is 400 Bad Request
        expect(response.status).to.eq(400)
        
        // Step 4: Verify the error message
        expect(response.body.message).to.include('rating already exists')
      })
    })
  })

  it('Test Case 5: Retrieve User Ratings', () => {
    // Create multiple ratings for the driver
    const ratings = [
      { rating: 5, comment: 'Excellent!' },
      { rating: 4, comment: 'Very good' },
      { rating: 3, comment: 'Average' }
    ]

    // Create ratings sequentially
    cy.wrap(ratings).each((ratingData) => {
      createTestLoad(shipperAuth.token, 'SHIPPED').then((loadResponse) => {
        cy.request({
          method: 'POST',
          url: `${Cypress.env('API_BASE_URL')}/api/ratings`,
          headers: { Authorization: `Bearer ${shipperAuth.token}` },
          body: {
            loadId: loadResponse.body.id,
            ratedBy: shipperAuth.userId,
            ratedTo: driverAuth.userId,
            ...ratingData
          }
        })
      })
    }).then(() => {
      // Step 2: Call GET /api/ratings/user/:userId endpoint
      cy.request({
        method: 'GET',
        url: `${Cypress.env('API_BASE_URL')}/api/ratings/user/${driverAuth.userId}`,
        headers: { Authorization: `Bearer ${driverAuth.token}` }
      }).then((response) => {
        expect(response.status).to.eq(200)
        
        // Step 3: Verify the response contains all ratings
        const userRatings = response.body.ratings
        expect(userRatings.length).to.be.gte(3)
        
        // Step 4: Verify each rating contains required fields
        userRatings.forEach(rating => {
          expect(rating).to.have.all.keys(['loadId', 'ratedBy', 'rating', 'comment', 'createdAt'])
        })
        
        // Step 5: Verify ratings are sorted by creation date (newest first)
        for (let i = 0; i < userRatings.length - 1; i++) {
          const currentDate = new Date(userRatings[i].createdAt)
          const nextDate = new Date(userRatings[i + 1].createdAt)
          expect(currentDate.getTime()).to.be.gte(nextDate.getTime())
        }
      })
    })
  })

  it('Test Case 11: Rating Component Submission Test', () => {
    // Step 1-2: Login and navigate to completed load details
    cy.visit(`/loads/${testLoad.id}`, {
      onBeforeLoad: (win) => {
        win.localStorage.setItem('authToken', shipperAuth.token)
      }
    })

    // Step 3: Click on "Rate this delivery" button
    cy.get('[data-testid="rate-delivery-btn"]').click()
    
    // Step 4: Verify rating form appears with 1-5 star options
    cy.get('[data-testid="rating-form"]').should('be.visible')
    cy.get('[data-testid="star-rating"]').should('be.visible')
    cy.get('[data-testid="star-rating"] .star').should('have.length', 5)
    
    // Step 5: Select 4 stars
    cy.get('[data-testid="star-rating"] .star').eq(3).click()
    
    // Step 6: Enter a comment in the comment field
    cy.get('[data-testid="rating-comment"]').type('Great service, very professional!')
    
    // Step 7: Submit the rating
    cy.get('[data-testid="submit-rating-btn"]').click()
    
    // Step 8: Verify success message is displayed
    cy.get('[data-testid="success-message"]').should('contain', 'Rating submitted successfully')
    
    // Step 9: Verify the form is replaced with the submitted rating
    cy.get('[data-testid="rating-form"]').should('not.exist')
    cy.get('[data-testid="submitted-rating"]').should('be.visible')
    cy.get('[data-testid="submitted-rating"]').should('contain', '4')
    cy.get('[data-testid="submitted-rating"]').should('contain', 'Great service, very professional!')
  })
})

// Search Functionality Tests
describe('Search Functionality', () => {
  beforeEach(() => {
    cy.task('cleanDatabase')
    cy.task('seedTestData')
    loginUser('driver').then(({ token }) => {
      cy.wrap(token).as('authToken')
    })
  })

  it('Test Case 6: Basic Search for Loads by Pickup Location', () => {
    cy.get('@authToken').then((token) => {
      // Step 1-2: Login and navigate to search loads page
      cy.visit('/search', {
        onBeforeLoad: (win) => {
          win.localStorage.setItem('authToken', token)
        }
      })

      // Step 3: Enter a specific city in the pickup location search field
      cy.get('[data-testid="pickup-location-input"]').type('New York')
      
      // Step 4: Submit the search request
      cy.get('[data-testid="search-submit-btn"]').click()
      
      // Step 5: Verify the results only contain loads with matching pickup location
      cy.get('[data-testid="search-results"]').should('be.visible')
      cy.get('[data-testid="load-item"]').each(($el) => {
        cy.wrap($el).find('[data-testid="pickup-location"]').should('contain', 'New York')
      })
      
      // Step 6: Verify each result contains complete load information
      cy.get('[data-testid="load-item"]').each(($el) => {
        cy.wrap($el).should('contain.text', 'Pickup:')
        cy.wrap($el).should('contain.text', 'Delivery:')
        cy.wrap($el).should('contain.text', 'Weight:')
        cy.wrap($el).should('contain.text', 'Status:')
      })
    })
  })

  it('Test Case 7: Advanced Search with Multiple Criteria', () => {
    cy.get('@authToken').then((token) => {
      cy.visit('/search', {
        onBeforeLoad: (win) => {
          win.localStorage.setItem('authToken', token)
        }
      })

      // Step 3-6: Enter multiple search criteria
      cy.get('[data-testid="pickup-location-input"]').type('New York')
      cy.get('[data-testid="delivery-location-input"]').type('Los Angeles')
      cy.get('[data-testid="status-select"]').select('POSTED')
      cy.get('[data-testid="min-weight-input"]').type('500')
      cy.get('[data-testid="max-weight-input"]').type('2000')
      
      // Step 7: Submit the search request
      cy.get('[data-testid="search-submit-btn"]').click()
      
      // Step 8: Verify the results match ALL specified criteria
      cy.get('[data-testid="load-item"]').each(($el) => {
        cy.wrap($el).find('[data-testid="pickup-location"]').should('contain', 'New York')
        cy.wrap($el).find('[data-testid="delivery-location"]').should('contain', 'Los Angeles')
        cy.wrap($el).find('[data-testid="status"]').should('contain', 'POSTED')
        // Verify weight is within range
        cy.wrap($el).find('[data-testid="weight"]').invoke('text').then((weightText) => {
          const weight = parseInt(weightText.match(/\d+/)[0])
          expect(weight).to.be.gte(500)
          expect(weight).to.be.lte(2000)
        })
      })
    })
  })

  it('Test Case 8: Search Results Pagination', () => {
    cy.get('@authToken').then((token) => {
      cy.visit('/search', {
        onBeforeLoad: (win) => {
          win.localStorage.setItem('authToken', token)
        }
      })

      // Step 3: Enter a broad search term
      cy.get('[data-testid="pickup-location-input"]').type('New')
      
      // Step 4: Submit the search request
      cy.get('[data-testid="search-submit-btn"]').click()
      
      // Step 5: Verify the first page shows the default number of results
      cy.get('[data-testid="load-item"]').should('have.length', 10)
      
      // Step 6: Verify pagination controls are displayed
      cy.get('[data-testid="pagination-controls"]').should('be.visible')
      cy.get('[data-testid="next-page-btn"]').should('be.visible')
      
      // Store first page results
      cy.get('[data-testid="load-item"]').first().invoke('attr', 'data-load-id').as('firstPageFirstItem')
      
      // Step 7: Navigate to the second page
      cy.get('[data-testid="next-page-btn"]').click()
      
      // Step 8: Verify different results are displayed on the second page
      cy.get('@firstPageFirstItem').then((firstPageFirstItem) => {
        cy.get('[data-testid="load-item"]').first().invoke('attr', 'data-load-id').should('not.eq', firstPageFirstItem)
      })
    })
  })

  it('Test Case 13: Search Component Filter Interaction Test', () => {
    cy.get('@authToken').then((token) => {
      cy.visit('/search', {
        onBeforeLoad: (win) => {
          win.localStorage.setItem('authToken', token)
        }
      })

      // Step 3: Verify all filter controls are displayed
      cy.get('[data-testid="pickup-location-input"]').should('be.visible')
      cy.get('[data-testid="delivery-location-input"]').should('be.visible')
      cy.get('[data-testid="status-select"]').should('be.visible')
      cy.get('[data-testid="min-weight-input"]').should('be.visible')
      cy.get('[data-testid="max-weight-input"]').should('be.visible')
      
      // Step 4: Enter values in multiple filter fields
      cy.get('[data-testid="pickup-location-input"]').type('Chicago')
      cy.get('[data-testid="delivery-location-input"]').type('Miami')
      cy.get('[data-testid="status-select"]').select('POSTED')
      
      // Step 5: Click the search button
      cy.get('[data-testid="search-submit-btn"]').click()
      
      // Step 6: Verify results are displayed according to filters
      cy.get('[data-testid="search-results"]').should('be.visible')
      
      // Step 7: Click "Clear Filters" button
      cy.get('[data-testid="clear-filters-btn"]').click()
      
      // Step 8: Verify all filter fields are reset
      cy.get('[data-testid="pickup-location-input"]').should('have.value', '')
      cy.get('[data-testid="delivery-location-input"]').should('have.value', '')
      cy.get('[data-testid="status-select"]').should('have.value', '')
      
      // Step 9: Verify results are updated to show unfiltered loads
      cy.get('[data-testid="search-results"]').should('be.visible')
      cy.get('[data-testid="load-item"]').should('have.length.gt', 0)
    })
  })

  it('Test Case 18: Error Handling for Invalid Input in Search', () => {
    cy.get('@authToken').then((token) => {
      cy.visit('/search', {
        onBeforeLoad: (win) => {
          win.localStorage.setItem('authToken', token)
        }
      })

      // Step 3: Enter invalid data in weight field (negative number)
      cy.get('[data-testid="min-weight-input"]').type('-100')
      
      // Step 4: Submit the search
      cy.get('[data-testid="search-submit-btn"]').click()
      
      // Step 5: Verify appropriate error message is displayed
      cy.get('[data-testid="error-message"]').should('contain', 'Weight must be a positive number')
      
      // Clear the error
      cy.get('[data-testid="min-weight-input"]').clear()
      
      // Step 6: Enter extremely long text in location fields
      const longText = 'a'.repeat(1000)
      cy.get('[data-testid="pickup-location-input"]').type(longText)
      
      // Step 7: Submit the search
      cy.get('[data-testid="search-submit-btn"]').click()
      
      // Step 8: Verify system handles the input gracefully
      cy.get('[data-testid="error-message"]').should('contain', 'Location field is too long')
    })
  })
})

// Notifications System Tests
describe('Notifications System', () => {
  let userAuth

  beforeEach(() => {
    cy.task('cleanDatabase')
    cy.task('seedTestData')
    loginUser('driver').then((auth) => {
      userAuth = auth
    })
  })

  it('Test Case 10: Notifications Component UI Interaction Test', () => {
    // Step 1-2: Login and navigate to notifications page
    cy.visit('/notifications', {
      onBeforeLoad: (win) => {
        win.localStorage.setItem('authToken', userAuth.token)
      }
    })

    // Step 3: Verify notifications are displayed in a list
    cy.get('[data-testid="notifications-list"]').should('be.visible')
    cy.get('[data-testid="notification-item"]').should('have.length.gt', 0)
    
    // Step 4: Click on an unread notification
    cy.get('[data-testid="notification-item"].unread').first().click()
    
    // Step 5: Verify the notification is marked as read
    cy.get('[data-testid="notification-item"].unread').should('have.length.lt', 
      cy.get('[data-testid="notification-item"]').length
    )
    
    // Step 6: Click "Mark All as Read" button
    cy.get('[data-testid="mark-all-read-btn"]').click()
    
    // Step 7: Verify all notifications show as read
    cy.get('[data-testid="notification-item"].unread').should('not.exist')
    
    // Step 8: Verify the unread count indicator is updated to zero
    cy.get('[data-testid="unread-count"]').should('contain', '0')
  })

  it('Test Case 21: Verify User Notifications Retrieval', () => {
    // Step 2-3: Call GET /api/notifications/:userId endpoint
    cy.request({
      method: 'GET',
      url: `${Cypress.env('API_BASE_URL')}/api/notifications/${userAuth.userId}`,
      headers: { Authorization: `Bearer ${userAuth.token}` }
    }).then((response) => {
      expect(response.status).to.eq(200)
      
      // Step 4: Verify the response contains all user notifications
      expect(response.body.notifications).to.be.an('array')
      
      // Step 5: Verify each notification has required fields
      response.body.notifications.forEach(notification => {
        expect(notification).to.have.all.keys([
          'userId', 'title', 'message', 'type', 'read', 'relatedLoadId', 'createdAt'
        ])
      })
      
      // Step 6: Verify notifications are sorted by creation date (newest first)
      const notifications = response.body.notifications
      for (let i = 0; i < notifications.length - 1; i++) {
        const currentDate = new Date(notifications[i].createdAt)
        const nextDate = new Date(notifications[i + 1].createdAt)
        expect(currentDate.getTime()).to.be.gte(nextDate.getTime())
      }
    })
  })

  it('Test Case 22: Verify Unread Notifications Count', () => {
    // Step 2: Call GET /api/notifications/unread/:userId endpoint
    cy.request({
      method: 'GET',
      url: `${Cypress.env('API_BASE_URL')}/api/notifications/unread/${userAuth.userId}`,
      headers: { Authorization: `Bearer ${userAuth.token}` }
    }).then((response) => {
      expect(response.status).to.eq(200)
      
      // Step 3: Record the unread count
      const initialUnreadCount = response.body.unreadCount
      expect(initialUnreadCount).to.be.a('number')
      
      // Get a notification ID to mark as read
      cy.request({
        method: 'GET',
        url: `${Cypress.env('API_BASE_URL')}/api/notifications/${userAuth.userId}`,
        headers: { Authorization: `Bearer ${userAuth.token}` }
      }).then((notificationsResponse) => {
        const unreadNotification = notificationsResponse.body.notifications.find(n => !n.read)
        
        if (unreadNotification) {
          // Step 4: Mark one notification as read
          cy.request({
            method: 'PUT',
            url: `${Cypress.env('API_BASE_URL')}/api/notifications/read/${unreadNotification.id}`,
            headers: { Authorization: `Bearer ${userAuth.token}` }
          }).then(() => {
            // Step 5: Call GET /api/notifications/unread/:userId endpoint again
            cy.request({
              method: 'GET',
              url: `${Cypress.env('API_BASE_URL')}/api/notifications/unread/${userAuth.userId}`,
              headers: { Authorization: `Bearer ${userAuth.token}` }
            }).then((updatedResponse) => {
              // Step 6: Verify the unread count has decreased by 1
              expect(updatedResponse.body.unreadCount).to.eq(initialUnreadCount - 1)
            })
          })
        }
      })
    })
  })

  it('Test Case 23: Test Mark All Notifications as Read', () => {
    // Step 2: Call GET /api/notifications/unread/:userId to verify unread notifications exist
    cy.request({
      method: 'GET',
      url: `${Cypress.env('API_BASE_URL')}/api/notifications/unread/${userAuth.userId}`,
      headers: { Authorization: `Bearer ${userAuth.token}` }
    }).then((response) => {
      expect(response.body.unreadCount).to.be.gt(0)