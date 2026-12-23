import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        long[] a = new long[q];
        int head = 0, tail = 0;                       // the queue is a[head .. tail-1]
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            String op = tk.nextToken();
            switch (op) {
                case "enqueue": a[tail++] = Long.parseLong(tk.nextToken()); break;
                case "dequeue":
                    if (head == tail) sb.append("EMPTY\n");
                    else sb.append(a[head++]).append('\n');
                    break;
                case "front":
                    if (head == tail) sb.append("EMPTY\n");
                    else sb.append(a[head]).append('\n');
                    break;
                default: sb.append(tail - head).append('\n');
            }
        }
        System.out.print(sb);
    }
}
