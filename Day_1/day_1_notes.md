**API**: API is Application Programming Interface, it is an intermediate software that allows two software/systems talk to each other, and it sends & receives information from 1 software/system to another. They take input from the frontend & perform actions & get data from server & give the results back the frontend layer

## Types of APIs 
### API Classification Based on Accessibility
_Focus:_ Who is allowed to access and use the API?
- **Public API:** Available to external developers and applications; useful for broad integration, but may require API keys, rate limits and usage restrictions. Example: Google Maps API.
- **Private API:** Restricted to internal organizational systems; offers greater control over access, but limits external integration. Example: Employee Management API used within an organization.
- **Partner API:** Shared only with approved external business partners; enables controlled business integration, but requires partner onboarding and access management. Example: Razorpay payment integration API.
- **Composite API:** Combines multiple API operations into a single request; reduces client-side calls and simplifies data aggregation, but introduces orchestration complexity and potential dependency on multiple services. Example: A travel API combining flight, hotel and cab information.

### API Classification Based on Protocol / Architectural Style
_Focus:_ How do applications structure requests, exchange data and communicate?
- **REST (Representational State Transfer):** Resource-based architectural style using HTTP methods such as GET, POST, PUT, PATCH and DELETE; lightweight and widely adopted, but clients may receive more data than they need. Example: GET /employees/101 returning employee details.
- **SOAP (Simple Object Access Protocol):** XML-based messaging protocol with a strict message structure, WSDL service definitions and support for WS-Security; suitable for standardized enterprise integrations, but more verbose than typical REST/JSON communication. Example: Banking money-transfer API.
- **GraphQL:** Query language and runtime allowing clients to request only the required fields; reduces over-fetching and supports nested data retrieval, but complex queries can introduce performance and security challenges. Example: Requesting only a customer's name and profile picture from a social media API.
- **RPC (Remote Procedure Call):** Communication model where a client invokes a function on a remote server; useful for action-oriented operations, but creates tighter dependence on defined operations and their contracts. Example: calculateInterest(accountId, amount, rate).
- **gRPC:** High-performance RPC framework commonly using HTTP/2 and Protocol Buffers; efficient for service-to-service communication and streaming, but requires additional tooling and is less straightforward for browser-based clients. Example: Order Service calling Product Service to check inventory.
- **WebSocket:** Protocol supporting persistent, full-duplex communication between client and server; suitable for real-time updates, but requires connection management and reconnection handling. Example: Real-time chat application.

### API Classification Based on Application Architecture
_Focus:_ How are application components and backend services organized?
- **Monolithic Architecture:** Multiple business functionalities are implemented within one application or deployable unit; simpler to develop and deploy initially, but scaling individual functionalities and managing large application changes become difficult. Example: E-commerce backend containing user, product, order, payment and inventory modules in one application.
- **Microservices Architecture:** Application is divided into independently deployable services, each responsible for a specific business capability; enables independent scaling and deployment, but increases operational complexity and introduces inter-service communication and failure-handling challenges. Example: Separate User, Product, Order, Payment and Inventory services communicating through APIs or messaging systems.
