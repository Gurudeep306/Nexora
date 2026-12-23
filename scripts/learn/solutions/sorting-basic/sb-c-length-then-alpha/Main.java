import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] w = br.readLine().trim().split("\\s+");
        Arrays.sort(w, Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
        StringBuilder sb = new StringBuilder();
        for (String x : w) sb.append(x).append('\n');
        System.out.print(sb);
    }
}
