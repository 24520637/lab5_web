import { Messaging } from './Messaging.jsx';
import { createChatServices } from '../services/chat.js';

const services = createChatServices();

export default function ConfiguredMessaging() {
  return <Messaging services={services} />;
}
