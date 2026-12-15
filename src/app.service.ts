import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  home() {
    return `Server running on ${process.env.PORT}`;
  }
}
