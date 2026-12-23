import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final int N = 1000000;
        boolean[] composite = new boolean[N + 1];
        composite[0] = composite[1] = true;
        for (int p = 2; (long) p * p <= N; p++)
            if (!composite[p]) for (int x = p * p; x <= N; x += p) composite[x] = true;   // cross out multiples
        int[] pi = new int[N + 1];
        for (int x = 1; x <= N; x++) pi[x] = pi[x - 1] + (composite[x] ? 0 : 1);         // primes <= x
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int q = (int) in.nval;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            in.nextToken(); int a = (int) in.nval;
            in.nextToken(); int b = (int) in.nval;
            sb.append(pi[b] - pi[a - 1]).append('\n');
        }
        System.out.print(sb);
    }
}
